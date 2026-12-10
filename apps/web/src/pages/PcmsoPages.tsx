import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Download, FileHeart, Plus, Trash2 } from "lucide-react";
import { api } from "../lib/api";
import { useCompanyFilterStore } from "../lib/company-filter-store";
import { ModalField } from "../components/ui/modal";
import { RichTextEditor } from "../components/ui/RichTextEditor";
import type { Company } from "../lib/types";

interface Pcmso {
  id: string;
  companyId: string;
  title: string;
  status: "DRAFT" | "APPROVED" | string;
  code: string | null;
  issuedAt: string | null;
  validFrom: string | null;
  validUntil: string | null;
  coordinatorName: string | null;
  coordinatorCrm: string | null;
  coordinatorUf: string | null;
  coordinatorSpecialty: string | null;
  examinersText: string | null;
  description: string | null;
  modelHtml: string | null;
  updatedAt: string;
}

interface ProgramExam {
  name: string;
  onAdmission: boolean;
  afterAdmissionMonths: number | null;
  periodicityMonths: number;
  onReturn: boolean;
  onChange: boolean;
  onDismissal: boolean;
}
interface Program {
  ghes: { name: string; hazards: { name: string; category: string }[]; positions: { name: string; sectors: string[] }[] }[];
  sectors: { name: string; positions: { id: string; name: string; description: string | null; exams: ProgramExam[] }[] }[];
  pending: string[];
}

const day = (v: string | null) => (v ? v.slice(0, 10) : "");

export function PcmsoListPage() {
  const [items, setItems] = useState<Pcmso[] | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const navigate = useNavigate();
  const selectedCompanyId = useCompanyFilterStore((s) => s.selectedCompanyId);

  async function load() {
    const [list, comps] = await Promise.all([api.get<Pcmso[]>("/health/pcmso"), api.get<Company[]>("/companies")]);
    setItems(selectedCompanyId ? list.filter((p) => p.companyId === selectedCompanyId) : list);
    setCompanies(comps);
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCompanyId]);

  const nameOf = (id: string) => companies.find((c) => c.id === id)?.name ?? "—";

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">PCMSO</h1>
          <p className="mt-1 text-sm text-ink-muted">Programa de Controle Médico de Saúde Ocupacional — montado a partir dos GHE, cargos e riscos da empresa.</p>
        </div>
        <button className="btn-primary flex items-center gap-1.5" onClick={() => navigate(`/pcmso/novo${selectedCompanyId ? `?companyId=${selectedCompanyId}` : ""}`)}>
          <Plus size={15} /> Novo PCMSO
        </button>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items === null && <p className="text-sm text-ink-muted">Carregando…</p>}
        {items?.length === 0 && (
          <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-ink-muted sm:col-span-2 xl:col-span-3">
            Nenhum PCMSO ainda. Clique em “Novo PCMSO” para começar.
          </p>
        )}
        {items?.map((p) => (
          <Link key={p.id} to={`/pcmso/${p.id}`} className="flex flex-col gap-2 rounded-xl border border-line bg-paper-raised p-4 shadow-sm transition-colors hover:border-teal">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-tint text-teal-deep"><FileHeart size={19} /></span>
              <div className="min-w-0">
                <p className="truncate font-display font-semibold text-ink">{p.title}</p>
                <p className="truncate text-xs text-ink-muted">{nameOf(p.companyId)}</p>
              </div>
            </div>
            <p className="text-xs text-ink-muted">
              Vigência: {p.validFrom ? new Date(p.validFrom).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "—"} a{" "}
              {p.validUntil ? new Date(p.validUntil).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "—"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function PcmsoEditorPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const selectedCompanyId = useCompanyFilterStore((s) => s.selectedCompanyId);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyId, setCompanyId] = useState(search.get("companyId") ?? selectedCompanyId ?? "");
  const [f, setF] = useState({
    title: "PCMSO",
    code: "",
    issuedAt: new Date().toISOString().slice(0, 10),
    validFrom: "",
    validUntil: "",
    coordinatorName: "",
    coordinatorCrm: "",
    coordinatorUf: "",
    coordinatorSpecialty: "Medicina do Trabalho",
    examinersText: "",
    description: "",
  });
  const [modelHtml, setModelHtml] = useState("");
  const [program, setProgram] = useState<Program | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    api.get<Company[]>("/companies").then((list) => {
      setCompanies(list);
      setCompanyId((cur) => cur || list[0]?.id || "");
    });
  }, []);

  useEffect(() => {
    if (isNew) {
      api.get<{ html: string }>("/health/pcmso/model-default").then((r) => setModelHtml(r.html));
      return;
    }
    api.get<Pcmso>(`/health/pcmso/${id}`).then(async (p) => {
      setCompanyId(p.companyId);
      setF({
        title: p.title,
        code: p.code ?? "",
        issuedAt: day(p.issuedAt),
        validFrom: day(p.validFrom),
        validUntil: day(p.validUntil),
        coordinatorName: p.coordinatorName ?? "",
        coordinatorCrm: p.coordinatorCrm ?? "",
        coordinatorUf: p.coordinatorUf ?? "",
        coordinatorSpecialty: p.coordinatorSpecialty ?? "",
        examinersText: p.examinersText ?? "",
        description: p.description ?? "",
      });
      setModelHtml(p.modelHtml || (await api.get<{ html: string }>("/health/pcmso/model-default")).html);
    });
  }, [id, isNew]);

  useEffect(() => {
    if (!companyId) return;
    setProgram(null);
    api.get<Program>(`/health/pcmso/program?companyId=${encodeURIComponent(companyId)}`).then(setProgram).catch(() => setProgram(null));
  }, [companyId]);

  const payload = () => ({
    title: f.title.trim(),
    code: f.code.trim() || undefined,
    issuedAt: f.issuedAt || undefined,
    validFrom: f.validFrom || undefined,
    validUntil: f.validUntil || undefined,
    coordinatorName: f.coordinatorName.trim() || undefined,
    coordinatorCrm: f.coordinatorCrm.trim() || undefined,
    coordinatorUf: f.coordinatorUf.trim() || undefined,
    coordinatorSpecialty: f.coordinatorSpecialty.trim() || undefined,
    examinersText: f.examinersText.trim() || undefined,
    description: f.description.trim() || undefined,
    modelHtml,
  });

  async function save() {
    if (f.title.trim().length < 2) return setError("Informe o título do documento.");
    if (!companyId) return setError("Escolha a empresa.");
    setBusy(true);
    setError(null);
    try {
      if (isNew) {
        const created = await api.post<Pcmso>("/health/pcmso", { companyId, ...payload() });
        navigate(`/pcmso/${created.id}`, { replace: true });
      } else {
        await api.patch(`/health/pcmso/${id}`, payload());
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao salvar.");
    } finally {
      setBusy(false);
    }
  }

  async function pdf() {
    setBusy(true);
    setError(null);
    try {
      await api.patch(`/health/pcmso/${id}`, payload());
      const { blob, filename } = await api.getBlob(`/health/pcmso/${id}/pdf`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao gerar o PDF.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("Excluir este PCMSO?")) return;
    await api.del(`/health/pcmso/${id}`);
    navigate("/pcmso");
  }

  const input = (k: keyof typeof f, label: string, extra: { type?: string; placeholder?: string; required?: boolean } = {}) => (
    <ModalField label={label} required={extra.required}>
      <input className="input" aria-label={label} type={extra.type} placeholder={extra.placeholder} value={f[k]} onChange={(e) => set(k, e.target.value)} />
    </ModalField>
  );

  return (
    <div>
      <Link to="/pcmso" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft size={14} /> PCMSO</Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-semibold text-ink">{isNew ? "Novo PCMSO" : f.title}</h1>
        <div className="flex gap-2">
          {!isNew && (
            <>
              <button className="btn-ghost flex items-center gap-1.5 text-danger" onClick={remove}><Trash2 size={14} /> Excluir</button>
              <button className="btn-ghost flex items-center gap-1.5" disabled={busy} onClick={pdf}><Download size={14} /> Baixar PDF</button>
            </>
          )}
          <button className="btn-primary" disabled={busy} onClick={save}>{isNew ? "Criar PCMSO" : "Salvar"}</button>
        </div>
      </div>
      {error && <p className="mt-3 rounded-md border-l-2 border-amber bg-amber-tint px-3 py-2 text-sm">{error}</p>}

      <section className="card mt-4">
        <h2 className="font-display text-base font-semibold text-ink">Dados gerais</h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
          <ModalField label="Empresa" required>
            <select className="input" aria-label="Empresa" disabled={!isNew} value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </ModalField>
          <div className="md:col-span-2">{input("title", "Título do documento", { required: true })}</div>
          {input("code", "Código do documento", { placeholder: "ex.: PCMSO-2026-001" })}
          {input("issuedAt", "Data do documento", { type: "date" })}
          <div />
          {input("validFrom", "Início da vigência", { type: "date" })}
          {input("validUntil", "Fim da vigência", { type: "date" })}
        </div>
      </section>

      <section className="card mt-4">
        <h2 className="font-display text-base font-semibold text-ink">Médico coordenador e examinadores</h2>
        <p className="mt-1 text-xs text-ink-muted">O que ficar em branco sai no PDF como “Pendente de confirmação”. O sistema não assina nem declara conformidade.</p>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="md:col-span-2">{input("coordinatorName", "Nome do médico coordenador")}</div>
          {input("coordinatorCrm", "CRM")}
          {input("coordinatorUf", "UF do CRM")}
          <div className="md:col-span-2">{input("coordinatorSpecialty", "Especialidade")}</div>
          <div className="md:col-span-4">
            <ModalField label="Médicos examinadores (um por linha: Nome – CRM)">
              <textarea className="input min-h-[5rem]" aria-label="Médicos examinadores" value={f.examinersText} onChange={(e) => set("examinersText", e.target.value)} />
            </ModalField>
          </div>
          <div className="md:col-span-4">
            <ModalField label="Descrição / observações do documento">
              <textarea className="input min-h-[4rem]" aria-label="Descrição" value={f.description} onChange={(e) => set("description", e.target.value)} />
            </ModalField>
          </div>
        </div>
      </section>

      <section className="card mt-4">
        <h2 className="font-display text-base font-semibold text-ink">Exames por GHE e cargo (vindos do cadastro)</h2>
        <p className="mt-1 text-xs text-ink-muted">Para mudar, edite os riscos, exames e descrição nos cargos. O PDF sempre usa o cadastro atual da empresa.</p>
        {program === null && <p className="mt-3 text-sm text-ink-muted">Carregando…</p>}
        {program && program.pending.length > 0 && (
          <div className="mt-3 rounded-lg border border-amber/40 bg-amber-tint px-3 py-2 text-sm">
            <p className="flex items-center gap-1.5 font-medium"><AlertTriangle size={14} /> Pendências para validação do médico coordenador</p>
            <ul className="mt-1 list-disc pl-5 text-xs">{program.pending.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        )}
        {program?.sectors.map((s) => (
          <div key={s.name} className="mt-4">
            <p className="text-sm font-semibold text-ink">Setor: {s.name}</p>
            {s.positions.map((pos) => (
              <div key={pos.id} className="mt-2 overflow-x-auto">
                <p className="text-sm text-ink">Cargo: {pos.name}</p>
                <table className="mt-1 w-full text-xs">
                  <thead>
                    <tr className="bg-line text-left text-ink-muted">
                      {["Exame", "Adm.", "Após adm.", "Periódico", "Ret.", "Mud.", "Dem."].map((h) => <th key={h} className="px-2 py-1">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {pos.exams.map((e) => (
                      <tr key={e.name} className="border-t border-line">
                        <td className="px-2 py-1">{e.name}</td>
                        <td className="px-2 py-1">{e.onAdmission ? "X" : ""}</td>
                        <td className="px-2 py-1">{e.afterAdmissionMonths ? `${e.afterAdmissionMonths} m` : ""}</td>
                        <td className="px-2 py-1">{e.periodicityMonths > 0 ? `${e.periodicityMonths} meses` : ""}</td>
                        <td className="px-2 py-1">{e.onReturn ? "X" : ""}</td>
                        <td className="px-2 py-1">{e.onChange ? "X" : ""}</td>
                        <td className="px-2 py-1">{e.onDismissal ? "X" : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ))}
      </section>

      <section className="card mt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-ink">Texto do documento</h2>
          <button
            className="text-xs text-teal-deep underline"
            onClick={async () => {
              if (window.confirm("Restaurar o texto padrão? As edições serão perdidas.")) setModelHtml((await api.get<{ html: string }>("/health/pcmso/model-default")).html);
            }}
          >
            Restaurar texto padrão
          </button>
        </div>
        <p className="mt-1 text-xs text-ink-muted">Texto padrão no estilo do laudo de referência. Revise com o médico coordenador antes de emitir.</p>
        <div className="mt-3"><RichTextEditor value={modelHtml} onChange={setModelHtml} /></div>
      </section>
    </div>
  );
}
