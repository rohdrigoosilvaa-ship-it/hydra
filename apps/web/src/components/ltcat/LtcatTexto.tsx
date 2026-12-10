import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { api } from "../../lib/api";
import { RichTextEditor } from "../ui/RichTextEditor";

/** Texto padrão do laudo (editável), confirmação dos requisitos de EPI e pendências vindas do cadastro da empresa. */
export function LtcatTexto({
  ltcatId,
  companyId,
  modelHtml,
  epiConfirmed,
  locked,
  onSaved,
}: {
  ltcatId: string;
  companyId: string;
  modelHtml: string | null;
  epiConfirmed: boolean;
  locked: boolean;
  onSaved: () => void;
}) {
  const [html, setHtml] = useState("");
  const [confirmed, setConfirmed] = useState(epiConfirmed);
  const [pending, setPending] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (modelHtml) setHtml(modelHtml);
    else api.get<{ html: string }>("/ltcat/model-default").then((r) => setHtml(r.html));
  }, [modelHtml]);

  useEffect(() => {
    api.get<{ pending: string[] }>(`/ltcat/program?companyId=${encodeURIComponent(companyId)}`).then((r) => setPending(r.pending)).catch(() => setPending(null));
  }, [companyId]);

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      await api.patch(`/ltcat/${ltcatId}`, { modelHtml: html, epiRequirementsConfirmed: confirmed });
      setMsg("Salvo.");
      onSaved();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-8">
      <h2 className="font-display text-lg font-semibold text-ink">Texto do documento e conferência</h2>
      <p className="mt-1 text-xs text-ink-muted">
        O PDF é montado do cadastro da empresa (setores, GHE, cargos, riscos e medições). O que faltar sai como “Pendente de confirmação”. O sistema não assina nem declara conformidade.
      </p>

      {pending && pending.length > 0 && (
        <div className="mt-3 rounded-lg border border-amber/40 bg-amber-tint px-3 py-2 text-sm">
          <p className="flex items-center gap-1.5 font-medium"><AlertTriangle size={14} /> Pendências para validação do responsável técnico</p>
          <ul className="mt-1 list-disc pl-5 text-xs">{pending.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      )}

      <label className="mt-4 flex items-start gap-2 text-sm text-ink">
        <input type="checkbox" className="mt-1" disabled={locked} checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
        <span>
          O responsável técnico confirma o atendimento aos requisitos das NR-6 e NR-1 pelos EPI informados. Sem esta confirmação, as respostas saem como “Pendente de confirmação”.
        </span>
      </label>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm font-medium text-ink">Texto do documento</p>
        <button
          type="button"
          className="text-xs text-teal-deep underline"
          disabled={locked}
          onClick={async () => {
            if (window.confirm("Restaurar o texto padrão? As edições serão perdidas.")) setHtml((await api.get<{ html: string }>("/ltcat/model-default")).html);
          }}
        >
          Restaurar texto padrão
        </button>
      </div>
      <div className="mt-2"><RichTextEditor value={html} onChange={setHtml} /></div>
      <div className="mt-3 flex items-center gap-3">
        <button className="btn-primary" disabled={saving || locked} onClick={save}>{saving ? "Salvando…" : "Salvar texto"}</button>
        {msg && <span className="text-xs text-ink-muted">{msg}</span>}
      </div>
    </section>
  );
}
