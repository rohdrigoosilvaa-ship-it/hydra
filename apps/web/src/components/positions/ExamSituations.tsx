export interface ExamFlags {
  onAdmission: boolean;
  afterAdmissionMonths: number | null;
  onReturn: boolean;
  onChange: boolean;
  onDismissal: boolean;
}

export const DEFAULT_EXAM_FLAGS: ExamFlags = { onAdmission: true, afterAdmissionMonths: null, onReturn: false, onChange: true, onDismissal: false };

/** Em quais situações o exame é feito (NR-7): admissão, após admissão, retorno ao trabalho, mudança de função e demissão. */
export function ExamSituations({ value, onChange, label = "Situações do exame" }: { value: ExamFlags; onChange: (v: ExamFlags) => void; label?: string }) {
  const box = (key: "onAdmission" | "onReturn" | "onChange" | "onDismissal", text: string) => (
    <label className="flex items-center gap-1.5 text-xs text-ink-muted">
      <input type="checkbox" checked={value[key]} onChange={(e) => onChange({ ...value, [key]: e.target.checked })} aria-label={`${label}: ${text}`} />
      {text}
    </label>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {box("onAdmission", "Admissão")}
      <label className="flex items-center gap-1.5 text-xs text-ink-muted">
        Após adm.
        <input
          className="input w-14"
          type="number"
          min={1}
          max={120}
          aria-label={`${label}: após a admissão (meses)`}
          value={value.afterAdmissionMonths ?? ""}
          onChange={(e) => onChange({ ...value, afterAdmissionMonths: e.target.value ? Number(e.target.value) : null })}
        />
        meses
      </label>
      {box("onReturn", "Retorno ao trabalho")}
      {box("onChange", "Mudança de função")}
      {box("onDismissal", "Demissão")}
    </div>
  );
}

export function examSituationsText(e: Partial<ExamFlags> & { periodicityMonths?: number }): string {
  const s: string[] = [];
  if (e.onAdmission) s.push("admissão");
  if (e.afterAdmissionMonths) s.push(`${e.afterAdmissionMonths} meses após a admissão`);
  if (e.periodicityMonths && e.periodicityMonths > 0) s.push(`periódico ${e.periodicityMonths} meses`);
  if (e.onReturn) s.push("retorno");
  if (e.onChange) s.push("mudança de função");
  if (e.onDismissal) s.push("demissão");
  return s.join(", ");
}
