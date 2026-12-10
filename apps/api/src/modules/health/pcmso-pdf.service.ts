import { Injectable, NotFoundException } from "@nestjs/common";
import PDFDocument from "pdfkit";
import { PrismaService } from "../../core/prisma/prisma.service";
import { PERMISSIONS } from "../../core/permissions/permissions";
import type { RoleAssignmentClaim } from "../../core/auth/jwt.types";
import { companyScopeWhere } from "../org/scope.util";
import { POPPINS_BOLD_BASE64, POPPINS_SEMIBOLD_BASE64, POPPINS_REGULAR_BASE64 } from "../pgr/pgr-pdf.fonts";
import type { Block } from "../pgr/pgr-model.util";
import { PcmsoProgramService, type ProgramData, type ProgramExam } from "./pcmso-program.service";
import { parsePcmsoModel } from "./pcmso-model.util";
import { PCMSO_CHAPTERS, PCMSO_CONCLUSAO, PENDENTE, PLANO_PADRAO } from "./pcmso-templates";

const MARGIN = 50;
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const CONTENT_TOP = 58;
const CONTENT_BOTTOM = 790;

const C_INK = "#4d4d4d";
const C_BODY = "#444444";
const C_MUTED = "#6b6b6b";
const C_LINE = "#d9d9d9";
const C_GRAY_BAR = "#e6e6e6";
const C_GREEN = "#00994c";
const C_GREEN_DARK = "#00663d";

const CATEGORY_LABEL: Record<string, string> = {
  FISICO: "Físico",
  QUIMICO: "Químico",
  BIOLOGICO: "Biológico",
  ERGONOMICO: "Ergonômico",
  ACIDENTE: "Acidente",
  PSICOSSOCIAL: "Psicossocial",
};
const CATEGORY_COLOR: Record<string, string> = {
  FISICO: "#00994c",
  QUIMICO: "#c2362b",
  BIOLOGICO: "#8a5a2b",
  ERGONOMICO: "#8a6d00",
  ACIDENTE: "#2f80ed",
  PSICOSSOCIAL: "#7c5cbf",
};
const MONTH_ABBR = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

const nfc = (s: string | null | undefined): string => (s ?? "").normalize("NFC");
const fmtDate = (d: Date | null | undefined) => (d ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : PENDENTE);
const fmtMonthYear = (d: Date | null | undefined) =>
  d ? `${String(new Date(d).getUTCMonth() + 1).padStart(2, "0")}/${new Date(d).getUTCFullYear()}` : null;
const sanitize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").toUpperCase();

function isEmbeddableImage(buf: Buffer): boolean {
  return (
    (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) ||
    (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8)
  );
}

interface Cell {
  text: string;
  w: number;
  font?: string;
  size?: number;
  color?: string;
  fill?: string;
  align?: "left" | "center" | "right" | "justify";
  valign?: "top" | "middle";
}

/** 12 meses da vigência (ou do ano corrente quando não há vigência). */
function twelveMonths(validFrom: Date | null): { year: number; month: number }[] {
  const now = new Date();
  let year = validFrom ? validFrom.getUTCFullYear() : now.getFullYear();
  let month = validFrom ? validFrom.getUTCMonth() + 1 : 1;
  const out: { year: number; month: number }[] = [];
  for (let i = 0; i < 12; i++) {
    out.push({ year, month });
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return out;
}

@Injectable()
export class PcmsoPdfService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly program: PcmsoProgramService,
  ) {}

  async generate(tenantId: string, id: string, assignments: RoleAssignmentClaim[]) {
    const where = companyScopeWhere(assignments, PERMISSIONS.HEALTH_READ, tenantId);
    const pcmso = await this.prisma.pcmso.findFirst({ where: { ...where, id, deletedAt: null } });
    if (!pcmso) throw new NotFoundException("PCMSO não encontrado.");
    const data = await this.program.build(tenantId, pcmso.companyId);
    const schedules = pcmso.scheduleIds.length
      ? await this.prisma.actionSchedule.findMany({
          where: { id: { in: pcmso.scheduleIds }, tenantId, companyId: pcmso.companyId, deletedAt: null },
          include: { items: { orderBy: { position: "asc" } } },
          orderBy: { createdAt: "asc" },
        })
      : [];
    const logo = await this.fetchImage(data.company.logoUrl);
    const buffer = await this.render(pcmso, data, schedules, logo);
    return { buffer, filename: `PCMSO_${sanitize(data.company.legalName || data.company.name)}.pdf` };
  }

  private async fetchImage(url: string | null): Promise<Buffer | null> {
    if (!url) return null;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      return isEmbeddableImage(buf) ? buf : null;
    } catch {
      return null;
    }
  }

  private render(pcmso: any, data: ProgramData, schedules: any[], logo: Buffer | null): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: CONTENT_TOP, left: MARGIN, right: MARGIN, bottom: PAGE_HEIGHT - CONTENT_BOTTOM },
        autoFirstPage: false,
      });
      doc.registerFont("Poppins-Bold", Buffer.from(POPPINS_BOLD_BASE64, "base64"));
      doc.registerFont("Poppins-SemiBold", Buffer.from(POPPINS_SEMIBOLD_BASE64, "base64"));
      doc.registerFont("Poppins-Regular", Buffer.from(POPPINS_REGULAR_BASE64, "base64"));
      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const c = data.company;
      const legalName = nfc(c.legalName);
      const from = fmtMonthYear(pcmso.validFrom);
      const until = fmtMonthYear(pcmso.validUntil);
      const footerLeft = `${legalName}${c.cnpj ? ` — CNPJ ${c.cnpj}` : ""}`;
      const footerRight = from || until ? `Vigência ${from ?? "—"} a ${until ?? "—"}` : "";

      doc.on("pageAdded", () => {
        const originalBottom = doc.page.margins.bottom;
        doc.page.margins.bottom = 0;
        if (logo) {
          try {
            doc.image(logo, MARGIN, 14, { fit: [110, 28] });
          } catch {
            /* logo ilegível — segue sem */
          }
        }
        doc.font("Poppins-SemiBold").fontSize(8).fillColor(C_INK).text("PCMSO — Programa de Controle Médico de Saúde Ocupacional", MARGIN, 25, { width: CONTENT_WIDTH, align: "right", lineBreak: false });
        doc.moveTo(0, 46.5).lineTo(PAGE_WIDTH, 46.5).lineWidth(0.6).strokeColor("#e5e5e5").stroke();
        doc.moveTo(0, 803).lineTo(PAGE_WIDTH, 803).lineWidth(0.6).strokeColor("#e5e5e5").stroke();
        doc.font("Helvetica").fontSize(7.5).fillColor(C_BODY);
        doc.text(footerLeft, MARGIN, 811, { width: CONTENT_WIDTH * 0.62, align: "left", lineBreak: false });
        doc.text(footerRight, MARGIN, 811, { width: CONTENT_WIDTH, align: "right", lineBreak: false });
        doc.page.margins.bottom = originalBottom;
        doc.x = MARGIN;
        doc.y = CONTENT_TOP;
      });

      // ---------------- helpers ----------------
      const ensureSpace = (h: number) => {
        if (doc.y + h > CONTENT_BOTTOM) doc.addPage();
      };
      const gap = (h: number) => {
        doc.y += h;
        doc.x = MARGIN;
      };
      const bodyOpts = { width: CONTENT_WIDTH, align: "justify" as const, lineGap: 3 };
      const paragraph = (text: string) => {
        doc.font("Helvetica").fontSize(10);
        ensureSpace(Math.min(doc.heightOfString(nfc(text), bodyOpts), 40));
        doc.font("Helvetica").fontSize(10).fillColor(C_BODY).text(nfc(text), MARGIN, doc.y, bodyOpts);
        gap(6);
      };
      const termParagraph = (term: string, text: string) => {
        ensureSpace(40);
        doc.font("Helvetica-Bold").fontSize(10).fillColor(C_BODY).text(nfc(term), MARGIN, doc.y, { ...bodyOpts, continued: true });
        doc.font("Helvetica").text(nfc(text), { ...bodyOpts, continued: false });
        gap(6);
      };
      const bullets = (items: string[]) => {
        for (const item of items) {
          doc.font("Helvetica").fontSize(10);
          const w = CONTENT_WIDTH - 26;
          const h = doc.heightOfString(nfc(item), { width: w, align: "justify", lineGap: 3 });
          ensureSpace(Math.min(h, 60));
          doc.font("Helvetica").fontSize(10).fillColor(C_BODY);
          const y = doc.y;
          doc.text("•", MARGIN + 8, y, { lineBreak: false });
          doc.text(nfc(item), MARGIN + 26, y, { width: w, align: "justify", lineGap: 3 });
          gap(4);
        }
        gap(2);
      };
      const heading1 = (text: string) => {
        ensureSpace(60);
        doc.font("Poppins-Bold").fontSize(14).fillColor(C_GREEN_DARK).text(nfc(text), MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(8);
      };
      const heading2 = (text: string) => {
        ensureSpace(50);
        doc.font("Poppins-SemiBold").fontSize(11.5).fillColor(C_BODY).text(nfc(text), MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(5);
      };
      const frac = (f: number) => f * CONTENT_WIDTH;

      function drawRow(cells: Cell[], opts: { pad?: number; minH?: number; borderColor?: string } = {}): number {
        const pad = opts.pad ?? 6;
        let rowH = opts.minH ?? 0;
        const hs: number[] = [];
        for (const cell of cells) {
          doc.font(cell.font ?? "Helvetica").fontSize(cell.size ?? 9);
          const th = doc.heightOfString(nfc(cell.text) || " ", { width: cell.w - pad * 2, align: cell.align ?? "left", lineGap: 2 });
          hs.push(th);
          rowH = Math.max(rowH, th + pad * 2 - 2);
        }
        ensureSpace(rowH);
        const y = doc.y;
        let x = MARGIN;
        cells.forEach((cell, i) => {
          if (cell.fill) doc.rect(x, y, cell.w, rowH).fill(cell.fill);
          doc.rect(x, y, cell.w, rowH).lineWidth(0.6).strokeColor(opts.borderColor ?? C_LINE).stroke();
          const ty = cell.valign === "top" ? y + pad - 1 : y + (rowH - hs[i]!) / 2;
          doc.fillColor(cell.color ?? C_BODY).font(cell.font ?? "Helvetica").fontSize(cell.size ?? 9);
          doc.text(nfc(cell.text), x + pad, ty, { width: cell.w - pad * 2, align: cell.align ?? "left", lineGap: 2 });
          x += cell.w;
        });
        doc.y = y + rowH;
        doc.x = MARGIN;
        return rowH;
      }
      const bar = (text: string) =>
        drawRow([{ text, w: CONTENT_WIDTH, fill: C_GRAY_BAR, color: C_INK, align: "center", font: "Helvetica-Bold", size: 9.5 }], { minH: 24, borderColor: C_GRAY_BAR });
      const labelRow = (label: string, value: string | null | undefined) =>
        drawRow([
          { text: label, w: frac(0.25), font: "Helvetica-Bold", color: C_INK },
          { text: value && String(value).trim() ? nfc(String(value)) : PENDENTE, w: frac(0.75), color: value ? C_BODY : C_MUTED },
        ]);
      function renderBlocks(blocks: Block[]) {
        let list: string[] = [];
        const flush = () => {
          if (list.length) bullets(list);
          list = [];
        };
        for (const b of blocks) {
          if (b.type === "li") {
            list.push(b.text);
            continue;
          }
          flush();
          if (b.type === "h2") heading2(b.text);
          else paragraph(b.text);
        }
        flush();
      }

      const edited = parsePcmsoModel(pcmso.modelHtml);
      function chapter(n: number) {
        const ch = PCMSO_CHAPTERS.find((x) => x.n === n)!;
        heading1(ch.title);
        const blocks = edited.get(n);
        if (blocks) return renderBlocks(blocks);
        for (const p of ch.paragraphs ?? []) paragraph(p);
        if (ch.bullets) bullets(ch.bullets);
        for (const t of ch.terms ?? []) termParagraph(t.term, t.text);
        for (const p of ch.after ?? []) paragraph(p);
      }

      // ---------------- capa ----------------
      doc.addPage();
      doc.rect(MARGIN, 152, 72, 5).fill(C_GREEN);
      doc.font("Poppins-Bold").fontSize(56).fillColor(C_INK).text("PCMSO", MARGIN, 168, { width: CONTENT_WIDTH, lineBreak: false });
      doc.font("Poppins-SemiBold").fontSize(15).fillColor(C_GREEN_DARK).text("Programa de Controle Médico de Saúde Ocupacional", MARGIN, 248, { width: CONTENT_WIDTH, lineBreak: false });
      if (logo) {
        try {
          doc.image(logo, MARGIN, 300, { fit: [200, 120] });
        } catch {
          /* segue sem logo */
        }
      }
      doc.font("Poppins-Bold").fontSize(16).fillColor("#222222").text(legalName.toUpperCase(), MARGIN, 466, { width: CONTENT_WIDTH });
      gap(12);
      doc.font("Helvetica").fontSize(11).fillColor(C_BODY);
      for (const line of [`Início da vigência: ${from ?? PENDENTE}`, `Fim da vigência: ${until ?? PENDENTE}`]) {
        doc.text(line, MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(5);
      }

      // ---------------- índice ----------------
      doc.addPage();
      doc.font("Poppins-Bold").fontSize(20).fillColor(C_INK).text("Índice", MARGIN, 58, { width: CONTENT_WIDTH, align: "center" });
      gap(26);
      const toc = [...PCMSO_CHAPTERS.slice(0, 10).map((x) => x.title), "EXAMES DO GHE E POR CARGO", ...PCMSO_CHAPTERS.slice(10).map((x) => x.title), "CONCLUSÃO", "PLANO DE AÇÃO DO PCMSO"];
      for (const entry of toc) {
        const m = entry.match(/^(\d+\.)\s*(.*)$/);
        doc.fontSize(11).fillColor(C_BODY);
        if (m) {
          doc.font("Helvetica-Bold").text(`${m[1]} `, MARGIN, doc.y, { continued: true, width: CONTENT_WIDTH });
          doc.font("Helvetica").text(m[2]!, { continued: false, width: CONTENT_WIDTH });
        } else doc.font("Helvetica-Bold").text(entry, MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(12);
      }

      // ---------------- vigência e identificação ----------------
      doc.addPage();
      bar("VIGÊNCIA DO PCMSO");
      labelRow("Início da vigência", from);
      labelRow("Fim da vigência", until);
      gap(14);
      bar("IDENTIFICAÇÃO DA EMPRESA");
      labelRow("Empresa", c.legalName);
      labelRow("Endereço", c.address);
      labelRow("Complemento", c.complement);
      labelRow("CNPJ", c.cnpj);
      labelRow("CEP", c.cep);
      labelRow("Cidade", c.city);
      labelRow("Bairro", c.district);
      labelRow("UF", c.state);
      labelRow("CNAE", c.cnae);
      labelRow("Grau de risco", c.riskGrade ? String(c.riskGrade) : null);
      labelRow("Descrição CNAE", c.cnaeDescription);
      if (pcmso.description?.trim()) {
        gap(14);
        bar("DESCRIÇÃO");
        gap(6);
        paragraph(pcmso.description);
      }

      // ---------------- capítulos 1 a 10 ----------------
      doc.addPage();
      for (let n = 1; n <= 10; n++) {
        if (n > 1 && doc.y > CONTENT_BOTTOM - 140) doc.addPage();
        chapter(n);
        gap(6);
      }

      // ---------------- exames por GHE e por cargo ----------------
      doc.addPage();
      heading1("EXAMES DO GHE E POR CARGO");
      if (data.ghes.length === 0) paragraph("Nenhum GHE cadastrado para esta empresa.");
      for (const ghe of data.ghes) {
        ensureSpace(90);
        heading2(`GHE: ${ghe.name}`);
        const hw = [frac(0.55), frac(0.45)];
        drawRow(
          [
            { text: "PERIGO / FATOR DE RISCO", w: hw[0]!, font: "Helvetica-Bold", fill: C_GRAY_BAR, color: C_INK, size: 8.5 },
            { text: "GRUPO", w: hw[1]!, font: "Helvetica-Bold", fill: C_GRAY_BAR, color: C_INK, size: 8.5 },
          ],
          { borderColor: C_GRAY_BAR },
        );
        if (ghe.hazards.length === 0) drawRow([{ text: "Sem riscos cadastrados nos cargos deste GHE.", w: CONTENT_WIDTH, color: C_MUTED }]);
        for (const h of ghe.hazards)
          drawRow([
            { text: h.name, w: hw[0]!, size: 8.5 },
            { text: CATEGORY_LABEL[h.category] ?? h.category, w: hw[1]!, size: 8.5, font: "Helvetica-Bold", color: CATEGORY_COLOR[h.category] ?? C_BODY },
          ]);
        gap(6);
        const pw = [frac(0.6), frac(0.4)];
        drawRow(
          [
            { text: "CARGO", w: pw[0]!, font: "Helvetica-Bold", fill: C_GRAY_BAR, color: C_INK, size: 8.5 },
            { text: "SETOR", w: pw[1]!, font: "Helvetica-Bold", fill: C_GRAY_BAR, color: C_INK, size: 8.5 },
          ],
          { borderColor: C_GRAY_BAR },
        );
        for (const p of ghe.positions)
          drawRow([
            { text: p.name, w: pw[0]!, size: 8.5 },
            { text: p.sectors.join(", ") || "Setor não informado", w: pw[1]!, size: 8.5 },
          ]);
        gap(14);
      }

      const colW = [frac(0.3), frac(0.1), frac(0.11), frac(0.15), frac(0.11), frac(0.11), frac(0.12)];
      const mark = (v: boolean) => (v ? "X" : "");
      const examHeader = () =>
        drawRow(
          ["EXAMES", "ADMISSÃO", "APÓS ADM.", "PERIÓDICO", "RET. TRAB.", "MUD. FUNÇ.", "DEMISSÃO"].map((t, i) => ({
            text: t,
            w: colW[i]!,
            font: "Helvetica-Bold",
            size: 7.5,
            fill: C_GRAY_BAR,
            color: C_INK,
            align: i === 0 ? ("left" as const) : ("center" as const),
          })),
          { borderColor: C_GRAY_BAR, pad: 4, minH: 22 },
        );
      const examRow = (e: ProgramExam) =>
        drawRow(
          [
            { text: e.name, w: colW[0]!, size: 8, font: e.standard ? "Helvetica-Bold" : "Helvetica" },
            { text: mark(e.onAdmission), w: colW[1]!, align: "center", size: 8.5 },
            { text: e.afterAdmissionMonths ? `${e.afterAdmissionMonths} meses` : "", w: colW[2]!, align: "center", size: 8 },
            { text: e.periodicityMonths > 0 ? `${e.periodicityMonths} meses` : "", w: colW[3]!, align: "center", size: 8 },
            { text: mark(e.onReturn), w: colW[4]!, align: "center", size: 8.5 },
            { text: mark(e.onChange), w: colW[5]!, align: "center", size: 8.5 },
            { text: mark(e.onDismissal), w: colW[6]!, align: "center", size: 8.5 },
          ],
          { pad: 4 },
        );

      for (const sector of data.sectors) {
        doc.addPage();
        heading1(`Setor: ${sector.name}`);
        for (const pos of sector.positions) {
          ensureSpace(120);
          heading2(`Cargo: ${pos.name}`);
          doc.font("Helvetica-Bold").fontSize(9).fillColor(C_INK).text("Descrição detalhada", MARGIN, doc.y, { width: CONTENT_WIDTH });
          gap(3);
          if (pos.description?.trim()) paragraph(pos.description);
          else {
            doc.font("Helvetica").fontSize(10).fillColor(C_MUTED).text(PENDENTE, MARGIN, doc.y, { width: CONTENT_WIDTH });
            gap(8);
          }
          examHeader();
          for (const e of pos.exams) examRow(e);
          gap(16);
        }
      }

      // ---------------- 11 médico examinador ----------------
      doc.addPage();
      heading1(PCMSO_CHAPTERS.find((x) => x.n === 11)!.title);
      paragraph(PCMSO_CHAPTERS.find((x) => x.n === 11)!.paragraphs![0]!);
      const examiners = String(pcmso.examinersText ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (examiners.length) bullets(examiners);
      else paragraph(PENDENTE);
      gap(8);
      chapter(12);
      gap(6);
      chapter(13);
      gap(10);
      heading1("CONCLUSÃO");
      paragraph(PCMSO_CONCLUSAO);
      gap(10);

      // ---------------- plano de ação ----------------
      doc.addPage();
      heading1("PLANO DE AÇÃO DO PCMSO");
      const months = twelveMonths(pcmso.validFrom);
      const first = frac(0.3);
      const mw = (CONTENT_WIDTH - first) / 12;
      const gridHeader = (extra?: string) => {
        ensureSpace(40);
        const y = doc.y;
        doc.rect(MARGIN, y, CONTENT_WIDTH, 24).fill(C_GRAY_BAR);
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(C_INK).text(extra ?? "AÇÃO", MARGIN + 6, y + 8, { width: first - 8, lineBreak: false });
        months.forEach((m, i) =>
          doc.text(`${MONTH_ABBR[m.month - 1]}/${String(m.year).slice(2)}`, MARGIN + first + i * mw, y + 8, { width: mw, align: "center", lineBreak: false }),
        );
        doc.y = y + 24;
        doc.x = MARGIN;
      };
      const gridRow = (label: string, resp: string, marks: boolean[]) => {
        doc.font("Helvetica").fontSize(8);
        const rowH = Math.max(28, doc.heightOfString(nfc(label), { width: first - 12 }) + (resp ? 22 : 14));
        ensureSpace(rowH);
        const y = doc.y;
        doc.rect(MARGIN, y, CONTENT_WIDTH, rowH).lineWidth(0.6).strokeColor(C_LINE).stroke();
        doc.font("Helvetica").fontSize(8).fillColor(C_BODY).text(nfc(label), MARGIN + 6, y + 7, { width: first - 12 });
        if (resp) doc.font("Helvetica").fontSize(6.5).fillColor(C_MUTED).text(nfc(resp), MARGIN + 6, doc.y, { width: first - 12 });
        marks.forEach((on, i) => {
          if (on) doc.circle(MARGIN + first + i * mw + mw / 2, y + rowH / 2, 2.8).lineWidth(0.9).strokeColor(C_GREEN).stroke();
        });
        doc.y = y + rowH;
        doc.x = MARGIN;
      };
      if (schedules.length === 0) {
        paragraph("Plano padrão do PCMSO — pode ser substituído por um plano de ação da empresa vinculado a este documento.");
        gridHeader();
        for (const it of PLANO_PADRAO) {
          const marks = months.map((_, i) => (it.months === "all" ? true : it.months === "last" ? i === 11 : it.months.includes(i + 1)));
          gridRow(it.what, "Responsável: Medicina do Trabalho", marks);
        }
      } else {
        for (const sch of schedules) {
          const start = new Date(sch.startMonth);
          const sm: { year: number; month: number }[] = [];
          let y = start.getUTCFullYear();
          let mo = start.getUTCMonth() + 1;
          for (let i = 0; i < 12; i++) {
            sm.push({ year: y, month: mo });
            mo += 1;
            if (mo > 12) {
              mo = 1;
              y += 1;
            }
          }
          heading2(sch.name);
          months.splice(0, 12, ...sm);
          gridHeader();
          for (const it of sch.items)
            gridRow(it.what, it.responsible ? `Responsável: ${it.responsible}` : "", sm.map((m) => it.months.includes(`${m.year}-${String(m.month).padStart(2, "0")}`)));
          gap(12);
        }
      }

      // ---------------- pendências e assinatura ----------------
      if (data.pending.length) {
        gap(14);
        ensureSpace(80);
        bar("PENDÊNCIAS PARA VALIDAÇÃO DO MÉDICO COORDENADOR");
        for (const p of data.pending) drawRow([{ text: `• ${p}`, w: CONTENT_WIDTH, size: 8.5, color: C_BODY }], { pad: 5 });
      }
      gap(24);
      ensureSpace(110);
      const sigY = doc.y + 30;
      doc.moveTo(MARGIN + 60, sigY).lineTo(PAGE_WIDTH - MARGIN - 60, sigY).lineWidth(0.6).strokeColor(C_INK).stroke();
      doc.font("Helvetica-Bold").fontSize(10).fillColor(C_INK).text(nfc(pcmso.coordinatorName) || PENDENTE, MARGIN, sigY + 6, { width: CONTENT_WIDTH, align: "center" });
      const crm = pcmso.coordinatorCrm ? `CRM ${pcmso.coordinatorCrm}${pcmso.coordinatorUf ? `/${pcmso.coordinatorUf}` : ""}` : `CRM: ${PENDENTE}`;
      doc.font("Helvetica").fontSize(9).fillColor(C_BODY).text(crm, MARGIN, doc.y + 2, { width: CONTENT_WIDTH, align: "center" });
      doc.text(`Médico coordenador do PCMSO — ${nfc(pcmso.coordinatorSpecialty) || "Medicina do Trabalho"}`, MARGIN, doc.y + 2, { width: CONTENT_WIDTH, align: "center" });
      doc.fontSize(8).fillColor(C_MUTED).text(`${pcmso.issuedAt ? `Elaborado em ${fmtDate(pcmso.issuedAt)}. ` : ""}Documento sem assinatura até a validação do médico coordenador.`, MARGIN, doc.y + 8, { width: CONTENT_WIDTH, align: "center" });

      doc.end();
    });
  }
}
