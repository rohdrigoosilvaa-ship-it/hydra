import { PCMSO_CHAPTERS } from "./pcmso-templates";
import { htmlToBlocks, type Block } from "../pgr/pgr-model.util";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Capítulos de texto editável do PCMSO (11 = lista de médicos, montada pelo sistema; não é editável). */
export const EDITABLE_CHAPTERS = PCMSO_CHAPTERS.filter((c) => c.n !== 11);

/** Texto padrão em HTML, para o editor. */
export function pcmsoDefaultModelHtml(): string {
  return EDITABLE_CHAPTERS.map((c) => {
    const parts = [`<h1>${esc(c.title)}</h1>`];
    for (const p of c.paragraphs ?? []) parts.push(`<p>${esc(p)}</p>`);
    if (c.bullets?.length) parts.push(`<ul>${c.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`);
    for (const t of c.terms ?? []) parts.push(`<p><strong>${esc(t.term)}</strong>${esc(t.text)}</p>`);
    for (const p of c.after ?? []) parts.push(`<p>${esc(p)}</p>`);
    return parts.join("");
  }).join("\n");
}

/** Texto editado → capítulos (por número) — o que não foi editado usa o padrão. */
export function parsePcmsoModel(html: string | null | undefined): Map<number, Block[]> {
  const out = new Map<number, Block[]>();
  if (!html?.trim()) return out;
  let cur: { n: number; blocks: Block[] } | null = null;
  for (const b of htmlToBlocks(html)) {
    if (b.type === "h1") {
      if (cur) out.set(cur.n, cur.blocks);
      const m = b.text.match(/^\s*(\d+)\s*[.\-–]/);
      const n = m ? Number(m[1]) : NaN;
      cur = EDITABLE_CHAPTERS.some((c) => c.n === n) ? { n, blocks: [] } : null;
    } else if (cur) cur.blocks.push(b);
  }
  if (cur) out.set(cur.n, cur.blocks);
  return out;
}
