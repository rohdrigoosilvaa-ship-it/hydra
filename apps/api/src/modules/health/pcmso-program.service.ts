import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../core/prisma/prisma.service";

/** Exame de um cargo com as situações em que é feito (NR-7). */
export interface ProgramExam {
  name: string;
  onAdmission: boolean;
  afterAdmissionMonths: number | null;
  /** Periódico em meses; 0 = sem periódico. */
  periodicityMonths: number;
  onReturn: boolean;
  onChange: boolean;
  onDismissal: boolean;
  /** Exame clínico padrão do PCMSO (todo cargo tem). */
  standard?: boolean;
}

export interface ProgramPosition {
  id: string;
  name: string;
  description: string | null;
  exams: ProgramExam[];
}

export interface ProgramData {
  company: {
    id: string;
    name: string;
    legalName: string;
    cnpj: string | null;
    address: string | null;
    complement: string | null;
    cep: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    cnae: string | null;
    cnaeDescription: string | null;
    riskGrade: number | null;
    logoUrl: string | null;
  };
  /** Cada GHE (ambiente) com os perigos dos riscos dos cargos e os cargos que transitam nele. */
  ghes: { name: string; hazards: { name: string; category: string }[]; positions: { name: string; sectors: string[] }[] }[];
  /** Setor → cargos com descrição e exames. */
  sectors: { name: string; positions: ProgramPosition[] }[];
  /** O que falta para o médico coordenador validar — nada é inventado. */
  pending: string[];
}

/** Exame clínico: obrigatório em todas as situações do PCMSO (anamnese ocupacional e exame físico e mental). */
export const CLINICAL_EXAM: ProgramExam = {
  name: "Exame clínico",
  onAdmission: true,
  afterAdmissionMonths: null,
  periodicityMonths: 12,
  onReturn: true,
  onChange: true,
  onDismissal: true,
  standard: true,
};

/** Monta, a partir do cadastro da empresa, o que o PCMSO precisa: GHE, riscos, setores, cargos e exames. */
@Injectable()
export class PcmsoProgramService {
  constructor(private readonly prisma: PrismaService) {}

  async build(tenantId: string, companyId: string): Promise<ProgramData> {
    const company = await this.prisma.company.findFirst({ where: { id: companyId, tenantId, deletedAt: null } });
    if (!company) throw new NotFoundException("Empresa não encontrada.");

    const [cnae, environments, positions, employees] = await Promise.all([
      company.cnae ? this.prisma.cnaeNr04.findFirst({ where: { code: company.cnae.trim() }, select: { description: true } }) : Promise.resolve(null),
      this.prisma.workEnvironment.findMany({
        where: { tenantId, companyId, deletedAt: null },
        orderBy: { name: "asc" },
        include: {
          positions: {
            include: {
              position: {
                include: { risks: { include: { hazard: { select: { name: true, category: true } } } } },
              },
            },
          },
        },
      }),
      this.prisma.position.findMany({
        where: { tenantId, companyId, deletedAt: null, status: "ACTIVE" },
        orderBy: { name: "asc" },
        include: { exams: { orderBy: { name: "asc" } } },
      }),
      this.prisma.employee.findMany({
        where: { tenantId, companyId, deletedAt: null, status: { not: "TERMINATED" } },
        select: { positionId: true, department: { select: { name: true } } },
      }),
    ]);

    // setores de cada cargo = setores dos colaboradores que o ocupam
    const sectorsOf = new Map<string, Set<string>>();
    for (const e of employees) {
      if (!e.positionId || !e.department) continue;
      (sectorsOf.get(e.positionId) ?? sectorsOf.set(e.positionId, new Set()).get(e.positionId)!).add(e.department.name);
    }
    const sectorNames = (positionId: string) => [...(sectorsOf.get(positionId) ?? [])].sort((a, b) => a.localeCompare(b, "pt-BR"));

    const pending: string[] = [];
    if (!company.cnae) pending.push("Empresa sem CNAE cadastrado.");
    if (!company.grauRisco) pending.push("Empresa sem grau de risco (NR-4) cadastrado.");
    if (!company.endereco && !company.cep) pending.push("Empresa sem endereço cadastrado.");

    const ghes = environments.map((env) => {
      const poss = env.positions.map((l) => l.position).filter((p) => !p.deletedAt);
      const hazards = new Map<string, { name: string; category: string }>();
      for (const p of poss) for (const r of p.risks) hazards.set(r.hazardId, { name: r.hazard.name, category: r.hazard.category });
      if (poss.length === 0) pending.push(`GHE "${env.name}" sem cargo vinculado.`);
      else if (hazards.size === 0) pending.push(`GHE "${env.name}" sem riscos nos cargos: os exames complementares dependem do PGR.`);
      return {
        name: env.name,
        hazards: [...hazards.values()].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name, "pt-BR")),
        positions: poss.map((p) => ({ name: p.name, sectors: sectorNames(p.id) })).sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
      };
    });

    const bySector = new Map<string, ProgramPosition[]>();
    for (const p of positions) {
      const exams: ProgramExam[] = [
        CLINICAL_EXAM,
        ...p.exams
          .filter((x) => x.name.trim().toLowerCase() !== CLINICAL_EXAM.name.toLowerCase())
          .map((x) => ({
            name: x.name,
            onAdmission: x.onAdmission,
            afterAdmissionMonths: x.afterAdmissionMonths,
            periodicityMonths: x.periodicityMonths,
            onReturn: x.onReturn,
            onChange: x.onChange,
            onDismissal: x.onDismissal,
          })),
      ];
      if (!p.description?.trim()) pending.push(`Cargo "${p.name}" sem descrição das atividades.`);
      if (exams.length === 1) pending.push(`Cargo "${p.name}" só tem o exame clínico: o médico coordenador deve confirmar se há exames complementares.`);
      const sectors = sectorNames(p.id);
      if (sectors.length === 0) pending.push(`Cargo "${p.name}" sem colaboradores com setor: setor não informado.`);
      const pos: ProgramPosition = { id: p.id, name: p.name, description: p.description, exams };
      for (const s of sectors.length ? sectors : ["Setor não informado"]) (bySector.get(s) ?? bySector.set(s, []).get(s)!).push(pos);
    }
    const sectors = [...bySector.entries()]
      .sort(([a], [b]) => (a === "Setor não informado" ? 1 : b === "Setor não informado" ? -1 : a.localeCompare(b, "pt-BR")))
      .map(([name, ps]) => ({ name, positions: ps }));

    return {
      company: {
        id: company.id,
        name: company.name,
        legalName: company.legalName ?? company.name,
        cnpj: company.cnpj,
        address: [company.endereco, company.numero].filter(Boolean).join(", ") || null,
        complement: company.complemento,
        cep: company.cep,
        city: company.cidade,
        district: company.bairro,
        state: company.estado,
        cnae: company.cnae,
        cnaeDescription: cnae?.description ?? null,
        riskGrade: company.grauRisco,
        logoUrl: company.logoUrl,
      },
      ghes,
      sectors,
      pending,
    };
  }
}
