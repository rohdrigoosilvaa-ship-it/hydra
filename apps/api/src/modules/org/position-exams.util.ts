import type { Prisma } from "@hydra/db";

interface Flags {
  onAdmission: boolean;
  afterAdmissionMonths: number | null;
  onReturn: boolean;
  onChange: boolean;
  onDismissal: boolean;
}

/**
 * Mantém os exames do cargo que vêm dos riscos ligados a ele: cada exame de cada risco do cargo existe uma vez
 * (vale a menor periodicidade e, nas marcações por situação, vale "sim" se algum risco pede); exame que veio de um
 * risco já desvinculado sai; exame lançado à mão no cargo (sem risco de origem) nunca é apagado.
 */
export async function syncPositionExams(db: Prisma.TransactionClient, tenantId: string, positionId: string) {
  const risks = await db.positionRisk.findMany({
    where: { positionId },
    select: {
      hazardId: true,
      hazard: { select: { exams: { select: { name: true, periodicityMonths: true, onAdmission: true, afterAdmissionMonths: true, onReturn: true, onChange: true, onDismissal: true } } } },
    },
  });
  const desired = new Map<string, { name: string; periodicityMonths: number; hazardId: string } & Flags>();
  for (const r of risks) {
    for (const e of r.hazard.exams) {
      const key = e.name.trim().toLowerCase();
      const cur = desired.get(key);
      if (!cur) {
        desired.set(key, { name: e.name.trim(), periodicityMonths: e.periodicityMonths, hazardId: r.hazardId, onAdmission: e.onAdmission, afterAdmissionMonths: e.afterAdmissionMonths, onReturn: e.onReturn, onChange: e.onChange, onDismissal: e.onDismissal });
      } else {
        // periodicidade: a menor que não seja 0 (0 = sem periódico); marcações: basta um risco pedir
        const p = [cur.periodicityMonths, e.periodicityMonths].filter((n) => n > 0);
        cur.periodicityMonths = p.length ? Math.min(...p) : 0;
        cur.onAdmission ||= e.onAdmission;
        cur.onReturn ||= e.onReturn;
        cur.onChange ||= e.onChange;
        cur.onDismissal ||= e.onDismissal;
        cur.afterAdmissionMonths = cur.afterAdmissionMonths ?? e.afterAdmissionMonths;
      }
    }
  }
  const existing = await db.positionExam.findMany({ where: { positionId } });
  const byName = new Map(existing.map((x) => [x.name.trim().toLowerCase(), x]));

  const stale = existing.filter((x) => x.hazardId && !desired.has(x.name.trim().toLowerCase())).map((x) => x.id);
  if (stale.length) await db.positionExam.deleteMany({ where: { id: { in: stale } } });

  for (const [key, want] of desired) {
    const have = byName.get(key);
    const data = {
      periodicityMonths: want.periodicityMonths,
      hazardId: want.hazardId,
      onAdmission: want.onAdmission,
      afterAdmissionMonths: want.afterAdmissionMonths,
      onReturn: want.onReturn,
      onChange: want.onChange,
      onDismissal: want.onDismissal,
    };
    if (!have) await db.positionExam.create({ data: { tenantId, positionId, name: want.name, ...data } });
    else if (have.hazardId) await db.positionExam.update({ where: { id: have.id }, data });
  }
}
