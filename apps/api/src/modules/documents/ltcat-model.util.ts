import { LTCAT_CHAPTERS } from "./ltcat-templates";
import { htmlToBlocks, type Block } from "../pgr/pgr-model.util";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const isSub = (n: string) => n.includes(".");

/** Texto padrão em HTML, para o editor (capítulos 3.1 e 3.1.1 viram subtítulos). */
export function ltcatDefaultModelHtml(): string {
  return LTCAT_CHAPTERS.map((c) => {
    const parts = [isSub(c.n) ? `<h2>${esc(c.title)}</h2>` : `<h1>${esc(c.title)}</h1>`];
    for (const p of c.paragraphs ?? []) parts.push(`<p>${esc(p)}</p>`);
    if (c.bullets?.length) parts.push(`<ul>${c.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`);
    for (const p of c.after ?? []) parts.push(`<p>${esc(p)}</p>`);
    return parts.join("");
  }).join("\n");
}

/** Texto editado → blocos por capítulo (chave = número, inclusive "3.1" e "3.1.1"). */
export function parseLtcatModel(html: string | null | undefined): Map<string, Block[]> {
  const out = new Map<string, Block[]>();
  if (!html?.trim()) return out;
  const known = new Set(LTCAT_CHAPTERS.map((c) => c.n));
  let cur: { n: string; blocks: Block[] } | null = null;
  for (const b of htmlToBlocks(html)) {
    if (b.type === "h1" || b.type === "h2") {
      if (cur) out.set(cur.n, cur.blocks);
      const m = b.text.match(/^\s*(\d+(?:\.\d+)*)[.\s-]/);
      cur = m && known.has(m[1]!) ? { n: m[1]!, blocks: [] } : null;
    } else if (cur) cur.blocks.push(b);
  }
  if (cur) out.set(cur.n, cur.blocks);
  return out;
}
