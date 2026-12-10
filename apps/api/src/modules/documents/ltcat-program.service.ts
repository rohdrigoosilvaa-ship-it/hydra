import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../core/prisma/prisma.service";

export interface LtcatRisk {
  hazardId: string;
  name: string;
  category: string;
  esocialCode: string | null;
  description: string | null;
  damage: string | null;
  source: string | null;
  evaluationCriteria: string;
  exposureType: string | null;
  measurementCompany: string | null;
  measurementTechnique: string | null;
  measurementEquipment: string | null;
  measurementDate: Date | null;
  measurementValue: number | null;
  measurementActionLevel: number | null;
  measurementLimit: number | null;
  epcStatus: string;
  epiStatus: string;
  epcNames: string[];
  epiNames: string[];
  adminMeasures: string | null;
  observations: string | null;
  specialRetirement: boolean;
}

export interface LtcatPosition {
  id: string;
  name: string;
  cbo: string | null;
  gfipCode: string | null;
  description: string | null;
  workSchedule: string | null;
  sectors: string[];
  opinionNotes: string | null;
  opinionConclusion: string | null;
}

export interface LtcatProgram {
  company: {
    legalName: string;
    name: string;
    cnpj: string | null;
    address: string | null;
    cnae: string | null;
    cnaeDescription: string | null;
    riskGrade: number | null;
    logoUrl: string | null;
  };
  /** Setor → cargos (tabela de caracterização). */
  sectors: { name: string; positions: string[] }[];
  /** Cada GHE (ambiente) com seus cargos e riscos físicos/químicos/biológicos. */
  ghes: { name: string; positions: LtcatPosition[]; risks: LtcatRisk[] }[];
  pending: string[];
}

const LTCAT_CATEGORIES = ["FISICO", "QUIMICO", "BIOLOGICO"];

/** Monta, do cadastro da empresa, o que o LTCAT precisa: setores, cargos, GHE e agentes nocivos. Nada é inventado. */
@Injectable()
export class LtcatProgramService {
  constructor(private readonly prisma: PrismaService) {}

  async build(tenantId: string, companyId: string): Promise<LtcatProgram> {
    const company = await this.prisma.company.findFirst({ where: { id: companyId, tenantId, deletedAt: null } });
    if (!company) throw new NotFoundException("Empresa não encontrada.");
    const [cnae, environments, employees] = await Promise.all([
      company.cnae ? this.prisma.cnaeNr04.findFirst({ where: { code: company.cnae.trim() }, select: { description: true } }) : Promise.resolve(null),
      this.prisma.workEnvironment.findMany({
        where: { tenantId, companyId, deletedAt: null },
        orderBy: { name: "asc" },
        include: {
          positions: {
            include: {
              position: {
                include: {
                  risks: {
                    include: {
                      hazard: true,
                      protection: { include: { equipment: { select: { name: true, kind: true } } } },
                    },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.employee.findMany({
        where: { tenantId, companyId, deletedAt: null, status: { not: "TERMINATED" } },
        select: { positionId: true, department: { select: { name: true } } },
      }),
    ]);

    const sectorsOf = new Map<string, Set<string>>();
    for (const e of employees) {
      if (!e.positionId || !e.department) continue;
      (sectorsOf.get(e.positionId) ?? sectorsOf.set(e.positionId, new Set()).get(e.positionId)!).add(e.department.name);
    }
    const sectorNames = (id: string) => [...(sectorsOf.get(id) ?? [])].sort((a, b) => a.localeCompare(b, "pt-BR"));

    const pending: string[] = [];
    if (!company.cnae) pending.push("Empresa sem CNAE cadastrado.");
    if (!company.grauRisco) pending.push("Empresa sem grau de risco (NR-4) cadastrado.");
    if (!company.endereco && !company.cep) pending.push("Empresa sem endereço cadastrado.");

    const num = (v: unknown) => (v == null ? null : Number(v));
    const bySector = new Map<string, Set<string>>();
    const ghes = environments.map((env) => {
      const poss = env.positions.map((l) => l.position).filter((p) => !p.deletedAt);
      if (poss.length === 0) pending.push(`GHE "${env.name}" sem cargo vinculado.`);
      const risks = new Map<string, LtcatRisk>();
      const positions: LtcatPosition[] = poss
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
        .map((p) => {
          const sectors = sectorNames(p.id);
          for (const s of sectors.length ? sectors : ["Setor não informado"]) (bySector.get(s) ?? bySector.set(s, new Set()).get(s)!).add(p.name);
          if (!sectors.length) pending.push(`Cargo "${p.name}" sem colaboradores com setor: setor não informado.`);
          if (!p.description?.trim()) pending.push(`Cargo "${p.name}" sem descrição das atividades.`);
          if (!p.cbo) pending.push(`Cargo "${p.name}" sem CBO.`);
          for (const r of p.risks) {
            if (!LTCAT_CATEGORIES.includes(r.hazard.category)) continue;
            const cur = risks.get(r.hazardId);
            const value = num(r.measurementValue);
            // um perigo por GHE: vale a medição mais alta
            if (cur && (cur.measurementValue ?? -1) >= (value ?? -1)) continue;
            const names = (kind: string) => r.protection.filter((x) => x.equipment.kind === kind).map((x) => x.equipment.name);
            risks.set(r.hazardId, {
              hazardId: r.hazardId,
              name: r.hazard.name,
              category: r.hazard.category,
              esocialCode: r.hazard.esocialCode,
              description: r.description ?? r.hazard.description,
              damage: r.damagePotential ?? r.hazard.damagePotential,
              source: r.sourceCircumstances ?? r.hazard.sourceCircumstances,
              evaluationCriteria: r.measurementType,
              exposureType: r.exposureType,
              measurementCompany: r.measurementCompany,
              measurementTechnique: r.measurementTechnique,
              measurementEquipment: r.measurementEquipment,
              measurementDate: r.measurementDate,
              measurementValue: value,
              measurementActionLevel: num(r.measurementActionLevel),
              measurementLimit: num(r.measurementLimit),
              epcStatus: r.epcStatus,
              epiStatus: r.epiStatus,
              epcNames: names("EPC"),
              epiNames: names("EPI"),
              adminMeasures: r.adminMeasures ?? r.hazard.adminMeasures,
              observations: r.observations,
              specialRetirement: r.specialRetirement,
            });
          }
          return {
            id: p.id,
            name: p.name,
            cbo: p.cbo,
            gfipCode: p.gfipCode,
            description: p.description,
            workSchedule: p.workSchedule,
            sectors,
            opinionNotes: p.technicalOpinionEnabled ? p.ltcatOpinionNotes : null,
            opinionConclusion: p.technicalOpinionEnabled ? p.ltcatOpinionConclusion : null,
          };
        });
      const list = [...risks.values()].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name, "pt-BR"));
      for (const r of list) {
        const isNoise = /ru[ií]do/i.test(r.name);
        if (isNoise && (r.measurementValue == null || r.measurementLimit == null)) pending.push(`GHE "${env.name}": ${r.name} sem medição (valor e limite de tolerância).`);
        else if (isNoise && (!r.measurementEquipment || !r.measurementTechnique || !r.measurementCompany)) pending.push(`GHE "${env.name}": ${r.name} com medição incompleta (empresa, técnica ou equipamento).`);
        if (r.epiStatus === "SIM" && r.epiNames.length === 0) pending.push(`GHE "${env.name}": ${r.name} indica EPI sem informar qual.`);
      }
      return { name: env.name, positions, risks: list };
    });

    const sectors = [...bySector.entries()]
      .sort(([a], [b]) => (a === "Setor não informado" ? 1 : b === "Setor não informado" ? -1 : a.localeCompare(b, "pt-BR")))
      .map(([name, set]) => ({ name, positions: [...set].sort((a, b) => a.localeCompare(b, "pt-BR")) }));

    return {
      company: {
        legalName: company.legalName ?? company.name,
        name: company.name,
        cnpj: company.cnpj,
        address:
          [[company.endereco, company.numero].filter(Boolean).join(", "), company.complemento, [company.bairro, [company.cidade, company.estado].filter(Boolean).join("/")].filter(Boolean).join(" - "), company.cep]
            .filter(Boolean)
            .join(" - ") || null,
        cnae: company.cnae,
        cnaeDescription: cnae?.description ?? null,
        riskGrade: company.grauRisco,
        logoUrl: company.logoUrl,
      },
      sectors,
      ghes,
      pending,
    };
  }
}
