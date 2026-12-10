import { Injectable, NotFoundException } from "@nestjs/common";
import PDFDocument from "pdfkit";
import { PrismaService } from "../../core/prisma/prisma.service";
import { PERMISSIONS } from "../../core/permissions/permissions";
import type { RoleAssignmentClaim } from "../../core/auth/jwt.types";
import { companyScopeWhere } from "../org/scope.util";
import { POPPINS_BOLD_BASE64, POPPINS_SEMIBOLD_BASE64, POPPINS_REGULAR_BASE64 } from "../pgr/pgr-pdf.fonts";
import type { Block } from "../pgr/pgr-model.util";
import { LtcatProgramService, type LtcatProgram, type LtcatRisk } from "./ltcat-program.service";
import { parseLtcatModel } from "./ltcat-model.util";
import * as T from "./ltcat-templates";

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
const C_GRAY_DARK = "#757575";
const C_GREEN = "#00994c";
const C_GREEN_DARK = "#00663d";
const CATEGORY_LABEL: Record<string, string> = { FISICO: "Físico", QUIMICO: "Químico", BIOLOGICO: "Biológico", ERGONOMICO: "Ergonômico", ACIDENTE: "Acidente", PSICOSSOCIAL: "Psicossocial" };
const CATEGORY_COLOR: Record<string, string> = { FISICO: "#00994c", QUIMICO: "#c2362b", BIOLOGICO: "#8a5a2b" };
const EXPOSURE_LABEL: Record<string, string> = { HABITUAL: "Habitual", EVENTUAL: "Eventual", INTERMITENTE: "Intermitente", PERMANENTE: "Permanente" };
const STATUS_LABEL: Record<string, string> = { SIM: "Implementa", NAO: "Não implementa", NAO_SE_APLICA: "Não se aplica" };

const nfc = (s: string | null | undefined): string => (s ?? "").normalize("NFC");
const fmtMonthYear = (d: Date | null | undefined) => (d ? `${String(new Date(d).getUTCMonth() + 1).padStart(2, "0")}/${new Date(d).getUTCFullYear()}` : null);
const fmtDate = (d: Date | null | undefined) => (d ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : T.PENDENTE);
const sanitize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").toUpperCase();
const isNoise = (name: string) => /ru[ií]do/i.test(name);
const dba = (v: number | null) => (v == null ? T.PENDENTE : `${v.toFixed(2)} dB(A)`);

function isEmbeddableImage(buf: Buffer): boolean {
  return (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) || (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8);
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

/** Conclusão indicativa de aposentadoria especial por agente — nunca é declaração automática. */
function retirementConclusion(r: LtcatRisk): string {
  if (isNoise(r.name)) {
    if (r.measurementValue == null || r.measurementLimit == null) return "Pendente de avaliação quantitativa (medição e limite de tolerância).";
    return r.measurementValue > r.measurementLimit
      ? "Indício de enquadramento como atividade especial (Anexo IV do RPS, código 2.0.1 — 25 anos): exposição acima do limite de tolerância. A confirmar pelo responsável técnico."
      : "Medição abaixo do limite de tolerância: sem enquadramento pelo critério de ruído. A confirmar pelo responsável técnico.";
  }
  if (r.specialRetirement) return "O cadastro indica aposentadoria especial; tempo (15, 20 ou 25 anos) a confirmar pelo responsável técnico.";
  return "Enquadramento pendente de análise pelo responsável técnico (Anexo IV do RPS).";
}

@Injectable()
export class LtcatPdfService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly program: LtcatProgramService,
  ) {}

  async generate(tenantId: string, id: string, assignments: RoleAssignmentClaim[]) {
    const where = companyScopeWhere(assignments, PERMISSIONS.LTCAT_READ, tenantId);
    const ltcat = await this.prisma.ltcat.findFirst({
      where: { ...where, id, deletedAt: null },
      include: { agents: { include: { ghe: true }, orderBy: { createdAt: "asc" } } },
    });
    if (!ltcat) throw new NotFoundException("LTCAT não encontrado.");
    const data = await this.program.build(tenantId, ltcat.companyId);
    const logo = await this.fetchImage(data.company.logoUrl);
    const buffer = await this.render(ltcat, data, logo);
    return { buffer, filename: `LTCAT_${sanitize(data.company.legalName || ltcat.title)}.pdf` };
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

  private render(ltcat: any, data: LtcatProgram, logo: Buffer | null): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: "A4", margins: { top: CONTENT_TOP, left: MARGIN, right: MARGIN, bottom: PAGE_HEIGHT - CONTENT_BOTTOM }, autoFirstPage: false, bufferPages: true });
      doc.registerFont("Poppins-Bold", Buffer.from(POPPINS_BOLD_BASE64, "base64"));
      doc.registerFont("Poppins-SemiBold", Buffer.from(POPPINS_SEMIBOLD_BASE64, "base64"));
      doc.registerFont("Poppins-Regular", Buffer.from(POPPINS_REGULAR_BASE64, "base64"));
      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const c = data.company;
      const legalName = nfc(c.legalName);
      const from = fmtMonthYear(ltcat.validFrom);
      const until = fmtMonthYear(ltcat.validUntil);
      const footerLeft = `${legalName}${c.cnpj ? ` — CNPJ ${c.cnpj}` : ""}`;
      const footerRight = from || until ? `Vigência ${from ?? "—"} a ${until ?? "—"}` : "";

      doc.on("pageAdded", () => {
        const ob = doc.page.margins.bottom;
        doc.page.margins.bottom = 0;
        if (logo) {
          try {
            doc.image(logo, MARGIN, 14, { fit: [110, 28] });
          } catch {
            /* logo ilegível */
          }
        }
        doc.font("Poppins-SemiBold").fontSize(8).fillColor(C_INK).text("LTCAT — Laudo Técnico das Condições Ambientais do Trabalho", MARGIN, 25, { width: CONTENT_WIDTH, align: "right", lineBreak: false });
        doc.moveTo(0, 46.5).lineTo(PAGE_WIDTH, 46.5).lineWidth(0.6).strokeColor("#e5e5e5").stroke();
        doc.moveTo(0, 803).lineTo(PAGE_WIDTH, 803).lineWidth(0.6).strokeColor("#e5e5e5").stroke();
        doc.font("Helvetica").fontSize(7.5).fillColor(C_BODY);
        doc.text(footerLeft, MARGIN, 811, { width: CONTENT_WIDTH * 0.62, align: "left", lineBreak: false });
        doc.text(footerRight, MARGIN, 811, { width: CONTENT_WIDTH, align: "right", lineBreak: false });
        doc.page.margins.bottom = ob;
        doc.x = MARGIN;
        doc.y = CONTENT_TOP;
      });

      // ---------- helpers ----------
      const sectionPage = new Map<string, number>();
      const mark = (key: string) => {
        if (!sectionPage.has(key)) sectionPage.set(key, doc.bufferedPageRange().count);
      };
      const markFromTitle = (t: string) => {
        const m = t.match(/^\s*(\d+(?:\.\d+)*)[.\s]/);
        if (m) mark(m[1]!);
      };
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
      const heading1 = (t: string) => {
        ensureSpace(60);
        markFromTitle(t);
        doc.font("Poppins-Bold").fontSize(14).fillColor(C_GREEN_DARK).text(nfc(t), MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(8);
      };
      const heading2 = (t: string) => {
        ensureSpace(50);
        markFromTitle(t);
        doc.font("Poppins-SemiBold").fontSize(11.5).fillColor(C_BODY).text(nfc(t), MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(5);
      };
      const frac = (f: number) => f * CONTENT_WIDTH;
      function drawRow(cells: Cell[], opts: { pad?: number; minH?: number; borderColor?: string } = {}) {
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
      }
      const bar = (text: string, fill = C_GRAY_BAR, color = C_INK) => drawRow([{ text, w: CONTENT_WIDTH, fill, color, align: "center", font: "Helvetica-Bold", size: 9.5 }], { minH: 24, borderColor: fill });
      const labelRow = (label: string, value: string | null | undefined, fallback = T.PENDENTE) =>
        drawRow([
          { text: label, w: frac(0.25), font: "Helvetica-Bold", color: C_MUTED },
          { text: value && value.trim() ? value : fallback, w: frac(0.75), color: value && value.trim() ? C_BODY : C_MUTED },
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
      const edited = parseLtcatModel(ltcat.modelHtml);
      function chapter(n: string) {
        const ch = T.LTCAT_CHAPTERS.find((x) => x.n === n)!;
        if (n.includes(".")) heading2(ch.title);
        else heading1(ch.title);
        const blocks = edited.get(n);
        if (blocks) return renderBlocks(blocks);
        for (const p of ch.paragraphs ?? []) paragraph(p);
        if (ch.bullets) bullets(ch.bullets);
        for (const p of ch.after ?? []) paragraph(p);
      }

      // ---------- capa ----------
      doc.addPage();
      doc.rect(MARGIN, 152, 72, 5).fill(C_GREEN);
      doc.font("Poppins-Bold").fontSize(56).fillColor(C_INK).text("LTCAT", MARGIN, 168, { width: CONTENT_WIDTH, lineBreak: false });
      doc.font("Poppins-SemiBold").fontSize(15).fillColor(C_GREEN_DARK).text("Laudo Técnico das Condições\nAmbientais do Trabalho", MARGIN, 248, { width: CONTENT_WIDTH });
      if (logo) {
        try {
          doc.image(logo, MARGIN, 330, { fit: [200, 120] });
        } catch {
          /* segue sem logo */
        }
      }
      doc.font("Poppins-Bold").fontSize(16).fillColor("#222222").text(legalName.toUpperCase(), MARGIN, 490, { width: CONTENT_WIDTH });
      gap(12);
      doc.font("Helvetica").fontSize(11).fillColor(C_BODY);
      for (const line of [`Início da vigência: ${from ?? T.PENDENTE}`, `Fim da vigência: ${until ?? T.PENDENTE}`]) {
        doc.text(line, MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(5);
      }

      // ---------- sumário (números de página preenchidos no final) ----------
      doc.addPage();
      doc.font("Poppins-Bold").fontSize(20).fillColor(C_INK).text("Sumário", MARGIN, 58, { width: CONTENT_WIDTH, align: "center" });
      gap(26);
      const tocPageIndex = doc.bufferedPageRange().count - 1;
      const toc: [string, string][] = [
        ["1", "1 - OBJETIVO"], ["2", "2 - CONDIÇÕES PRELIMINARES"], ["3", "3 - CÓDIGOS DO SISTEMA SEFIP/GFIP"],
        ["3.1", "3.1 - Trabalho permanente, não ocasional nem intermitente"], ["3.1.1", "3.1.1 - Agentes nocivos constatados no LTCAT"],
        ["4", "4 - PERFIL PROFISSIOGRÁFICO PREVIDENCIÁRIO - PPP"], ["5", "5 - APOSENTADORIA ESPECIAL"],
        ["6", "6 - DESCRIÇÃO DOS SETORES E CARGOS, RECONHECIMENTO DOS RISCOS AMBIENTAIS E CONCLUSÕES"],
        ["7", "7 - RECOMENDAÇÕES TÉCNICAS"], ["8", "8 - EMBASAMENTO LEGAL - PORTARIA 3.214/78"], ["9", "9 - REFERÊNCIAS BIBLIOGRÁFICAS"],
        ["10", "10 - RESPONSABILIDADE TÉCNICA"], ["11", "11 - ANEXOS"],
      ];
      const tocY: { key: string; y: number }[] = [];
      for (const [key, label] of toc) {
        tocY.push({ key, y: doc.y });
        doc.font("Helvetica").fontSize(10.5).fillColor(C_BODY).text(label, MARGIN, doc.y, { width: CONTENT_WIDTH - 40 });
        gap(10);
      }

      // ---------- capítulos 1 a 5 ----------
      doc.addPage();
      for (const n of ["1", "2", "3", "3.1", "3.1.1"]) {
        if (doc.y > CONTENT_BOTTOM - 150) doc.addPage();
        chapter(n);
        gap(6);
      }
      doc.addPage();
      chapter("4");
      gap(6);
      if (doc.y > CONTENT_BOTTOM - 150) doc.addPage();
      chapter("5");

      // ---------- 6. avaliação das condições ambientais ----------
      doc.addPage();
      mark("6");
      doc.rect(MARGIN, 330, 54, 5).fill(C_GREEN);
      doc.font("Poppins-Bold").fontSize(30).fillColor(C_INK).text("6.\nAvaliação das condições\nambientais", MARGIN, 354, { width: CONTENT_WIDTH });

      doc.addPage();
      doc.rect(MARGIN, 50, CONTENT_WIDTH, 3).fill(C_GREEN_DARK);
      doc.y = 68;
      doc.font("Poppins-SemiBold").fontSize(8).fillColor(C_GREEN).text("UNIDADE", MARGIN, doc.y, { width: CONTENT_WIDTH, characterSpacing: 1.6 });
      gap(6);
      doc.font("Poppins-Bold").fontSize(16).fillColor("#222222").text(legalName.toUpperCase(), MARGIN, doc.y, { width: CONTENT_WIDTH });
      gap(6);
      doc.font("Helvetica").fontSize(10.5).fillColor(C_BODY);
      if (c.name && nfc(c.name).trim().toLowerCase() !== legalName.trim().toLowerCase()) doc.text(`Nome fantasia: ${nfc(c.name)}`, MARGIN, doc.y, { width: CONTENT_WIDTH });
      doc.text(c.cnpj ? `CNPJ ${c.cnpj}` : `CNPJ: ${T.PENDENTE}`, MARGIN, doc.y, { width: CONTENT_WIDTH });
      gap(10);
      const label = (l: string, v: string | null) => {
        doc.font("Helvetica-Bold").fontSize(11).fillColor("#222222").text(l, MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(2);
        doc.font("Helvetica").fontSize(10.5).fillColor(v ? C_BODY : C_MUTED).text(nfc(v) || T.PENDENTE, MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(10);
      };
      label("Endereço", c.address);
      label("CNAE", c.cnae ? `${c.cnae}${c.cnaeDescription ? ` - ${c.cnaeDescription}` : ""}` : null);
      label("Grau de risco", c.riskGrade ? String(c.riskGrade) : null);
      gap(6);
      doc.font("Poppins-SemiBold").fontSize(12).fillColor(C_INK).text("Caracterização dos processos e ambientes de trabalho", MARGIN, doc.y, { width: CONTENT_WIDTH });
      gap(10);
      drawRow([{ text: "SETOR", w: frac(0.35), font: "Helvetica-Bold", fill: C_GRAY_BAR, size: 8.5 }, { text: "CARGO", w: frac(0.65), font: "Helvetica-Bold", fill: C_GRAY_BAR, size: 8.5 }], { borderColor: C_GRAY_BAR });
      for (const s of data.sectors)
        s.positions.forEach((p, i) => drawRow([{ text: i === 0 ? s.name : "", w: frac(0.35), size: 8.5 }, { text: p, w: frac(0.65), size: 8.5 }], { pad: 5 }));

      // ---------- GHE ----------
      for (const ghe of data.ghes) {
        doc.addPage();
        doc.font("Poppins-SemiBold").fontSize(8).fillColor(C_GREEN).text("GHE", MARGIN, doc.y, { width: CONTENT_WIDTH, characterSpacing: 1.6 });
        gap(4);
        doc.font("Poppins-Bold").fontSize(15).fillColor("#222222").text(nfc(ghe.name).toUpperCase(), MARGIN, doc.y, { width: CONTENT_WIDTH });
        gap(10);
        if (ghe.positions.length === 0) paragraph("Nenhum cargo vinculado a este GHE.");
        for (const p of ghe.positions) {
          ensureSpace(90);
          drawRow([{ text: `Setor: ${p.sectors.join(", ") || "Setor não informado"}`, w: CONTENT_WIDTH, fill: C_GRAY_DARK, color: "#ffffff", size: 9 }], { pad: 5 });
          drawRow([
            { text: `Cargo: ${p.name}`, w: frac(0.7), fill: C_GRAY_BAR, font: "Helvetica-Bold", size: 9, color: C_INK },
            { text: `GFIP: ${p.gfipCode || "Em branco"}`, w: frac(0.3), fill: C_GRAY_BAR, size: 9, color: C_INK },
          ], { pad: 5 });
          drawRow([{ text: p.description?.trim() || `Descrição das atividades: ${T.PENDENTE}`, w: CONTENT_WIDTH, size: 8.5, color: p.description?.trim() ? C_BODY : C_MUTED, align: "justify" }], { pad: 6 });
          drawRow([{ text: `CBO: ${p.cbo || T.PENDENTE}${p.workSchedule ? `   ·   Jornada: ${p.workSchedule}` : ""}`, w: CONTENT_WIDTH, size: 8.5, color: C_MUTED }], { pad: 5 });
        }
        gap(10);

        // perigos
        const noiseAbove: LtcatRisk[] = [];
        if (ghe.risks.length > 0) {
          drawRow([{ text: `Especificação dos perigos/fatores de risco — GHE ${nfc(ghe.name)}`, w: CONTENT_WIDTH, fill: C_GRAY_DARK, color: "#ffffff", size: 9.5, align: "center" }], { pad: 6 });
        }
        for (const r of ghe.risks) {
          ensureSpace(220);
          bar("Identificação");
          const color = CATEGORY_COLOR[r.category] ?? C_GREEN;
          drawRow([
            { text: "Grupo", w: frac(0.2), fill: color, color: "#fff", font: "Helvetica-Bold", align: "center" },
            { text: "Código eSocial", w: frac(0.25), fill: color, color: "#fff", font: "Helvetica-Bold", align: "center" },
            { text: "Perigo/Fator de Risco", w: frac(0.55), fill: color, color: "#fff", font: "Helvetica-Bold", align: "center" },
          ], { borderColor: color });
          drawRow([
            { text: CATEGORY_LABEL[r.category] ?? r.category, w: frac(0.2), align: "center" },
            { text: r.esocialCode ?? T.PENDENTE, w: frac(0.25), align: "center", color: r.esocialCode ? C_BODY : C_MUTED },
            { text: r.name, w: frac(0.55), align: "center" },
          ], { minH: 26 });
          labelRow("Descrição", r.description);
          labelRow("Fundamentação legal", T.legalBasisFor(r.name));
          labelRow("Possíveis lesões ou agravos à saúde", r.damage);
          labelRow("Fontes ou circunstâncias", r.source);
          bar("Avaliação");
          drawRow([
            { text: "Tipo de exposição", w: frac(0.5), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
            { text: "Critério", w: frac(0.5), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
          ]);
          drawRow([
            { text: r.exposureType ? EXPOSURE_LABEL[r.exposureType]! : T.PENDENTE, w: frac(0.5), align: "center", color: r.exposureType ? C_BODY : C_MUTED },
            { text: r.evaluationCriteria === "QUANTITATIVO" ? "Quantitativo" : "Qualitativo", w: frac(0.5), align: "center" },
          ]);
          labelRow("Tempo de exposição", null);
          const hasMeasure = r.measurementValue != null || r.measurementCompany || r.measurementTechnique || r.measurementEquipment;
          if (hasMeasure || isNoise(r.name)) {
            bar("Medição");
            drawRow([
              { text: "Empresa", w: frac(0.4), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
              { text: "Técnica utilizada", w: frac(0.3), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
              { text: "Equipamento", w: frac(0.3), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
            ]);
            const v = (s: string | null) => ({ text: s?.trim() || T.PENDENTE, color: s?.trim() ? C_BODY : C_MUTED, align: "center" as const });
            drawRow([{ ...v(r.measurementCompany), w: frac(0.4) }, { ...v(r.measurementTechnique), w: frac(0.3) }, { ...v(r.measurementEquipment), w: frac(0.3) }]);
            drawRow([
              { text: "Data da medição", w: frac(0.25), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
              { text: "Medição", w: frac(0.25), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
              { text: "Nível de ação", w: frac(0.25), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
              { text: "LT", w: frac(0.25), font: "Helvetica-Bold", color: C_MUTED, align: "center" },
            ]);
            drawRow([
              { text: fmtDate(r.measurementDate), w: frac(0.25), align: "center" },
              { text: dba(r.measurementValue), w: frac(0.25), align: "center" },
              { text: dba(r.measurementActionLevel), w: frac(0.25), align: "center" },
              { text: dba(r.measurementLimit), w: frac(0.25), align: "center" },
            ]);
            if (isNoise(r.name) && r.measurementValue != null && r.measurementLimit != null && r.measurementValue > r.measurementLimit) noiseAbove.push(r);
          }
          bar("Prevenção e controle");
          drawRow(["Utiliza EPC", "EPC eficaz", "Utiliza EPI", "EPI eficaz"].map((t) => ({ text: t, w: frac(0.25), font: "Helvetica-Bold", color: C_MUTED, align: "center" as const })));
          drawRow([
            { text: STATUS_LABEL[r.epcStatus] ?? r.epcStatus, w: frac(0.25), align: "center" },
            { text: r.epcStatus === "SIM" ? T.PENDENTE : "Não se aplica", w: frac(0.25), align: "center", color: r.epcStatus === "SIM" ? C_MUTED : C_BODY },
            { text: r.epiStatus === "SIM" ? "Utilizado" : STATUS_LABEL[r.epiStatus] ?? r.epiStatus, w: frac(0.25), align: "center" },
            { text: r.epiStatus === "SIM" ? (ltcat.epiRequirementsConfirmed ? "Sim" : T.PENDENTE) : "Não se aplica", w: frac(0.25), align: "center", color: r.epiStatus === "SIM" && !ltcat.epiRequirementsConfirmed ? C_MUTED : C_BODY },
          ]);
          labelRow("Medidas coletivas (EPC)", r.epcNames.join("; "), r.epcStatus === "SIM" ? T.PENDENTE : "Não se aplica");
          labelRow("Medidas individuais (EPI)", r.epiNames.join("; "), r.epiStatus === "SIM" ? T.PENDENTE : "Não se aplica");
          labelRow("Medidas administrativas", r.adminMeasures, "Não informado");
          if (r.observations?.trim()) labelRow("Observação", r.observations);
          gap(12);
        }

        // requisitos de EPI (NR-6 / NR-1): nunca declarados automaticamente
        if (ghe.risks.some((r) => r.epiStatus === "SIM")) {
          ensureSpace(120);
          drawRow([{ text: "Atendimento aos requisitos das NR-06 e NR-01 do MTP pelos EPI informados (*)", w: CONTENT_WIDTH, fill: C_GRAY_BAR, color: C_INK, font: "Helvetica-Bold", align: "center" }], { pad: 6, borderColor: C_GRAY_BAR });
          for (const q of T.REQUISITOS_EPI)
            drawRow([
              { text: q, w: frac(0.84), size: 8.5, font: "Helvetica-Bold", color: C_MUTED },
              { text: ltcat.epiRequirementsConfirmed ? "Sim" : T.PENDENTE, w: frac(0.16), size: 8, align: "center", color: ltcat.epiRequirementsConfirmed ? C_BODY : C_MUTED },
            ], { pad: 5 });
          doc.font("Helvetica").fontSize(7.5).fillColor(C_MUTED).text("(*) Respostas confirmadas pelo responsável técnico; sem confirmação, constam como pendentes.", MARGIN, doc.y + 3, { width: CONTENT_WIDTH });
          gap(14);
        }

        // parecer técnico
        const opinions = ghe.positions.filter((p) => p.opinionNotes?.trim() || p.opinionConclusion?.trim());
        if (noiseAbove.length || opinions.length) {
          ensureSpace(80);
          drawRow([{ text: "Parecer Técnico", w: CONTENT_WIDTH, fill: C_GRAY_DARK, color: "#fff", size: 9.5 }], { pad: 6 });
          if (noiseAbove.length) drawRow([{ text: T.PARECER_RUIDO, w: CONTENT_WIDTH, size: 8.5, align: "justify" }], { pad: 6 });
          for (const p of opinions) drawRow([{ text: `${p.name}: ${[p.opinionNotes, p.opinionConclusion].filter((x) => x?.trim()).join(" — ")}`, w: CONTENT_WIDTH, size: 8.5, align: "justify" }], { pad: 6 });
          gap(12);
        }

        // conclusão da aposentadoria especial
        ensureSpace(120);
        drawRow([{ text: `Conclusão da Aposentadoria Especial — GHE ${nfc(ghe.name)}`, w: CONTENT_WIDTH, fill: C_GRAY_DARK, color: "#fff", size: 9.5 }], { pad: 6 });
        for (const cat of ["FISICO", "QUIMICO", "BIOLOGICO"]) {
          drawRow([{ text: `Agente ${CATEGORY_LABEL[cat]!.toLowerCase()}`, w: CONTENT_WIDTH, font: "Helvetica-Bold", size: 9 }], { pad: 5 });
          const list = ghe.risks.filter((r) => r.category === cat);
          if (list.length === 0)
            drawRow([{ text: `Não há agente ${CATEGORY_LABEL[cat]!.toLowerCase()} cadastrado no inventário deste GHE (ausência de agentes ambientais que possam derivar em riscos ${cat === "FISICO" ? "físicos" : cat === "QUIMICO" ? "químicos" : "biológicos"}, conforme o inventário).`, w: CONTENT_WIDTH, size: 8.5 }], { pad: 5 });
          for (const r of list)
            drawRow([
              { text: `${r.name}${r.esocialCode ? ` - eSocial ${r.esocialCode}` : ""}`, w: frac(0.38), font: "Helvetica-Bold", size: 8.5, color: C_MUTED },
              { text: retirementConclusion(r), w: frac(0.62), size: 8.5 },
            ], { pad: 5 });
        }
      }

      // agentes lançados manualmente no LTCAT (cadastro anterior) — preservados
      const manual: any[] = ltcat.agents ?? [];
      if (manual.length) {
        doc.addPage();
        heading2("Agentes lançados manualmente neste laudo");
        for (const a of manual) {
          drawRow([
            { text: `${CATEGORY_LABEL[a.agentCategory] ?? a.agentCategory}: ${a.agentName}${a.ghe ? ` (${a.ghe.name})` : ""}`, w: CONTENT_WIDTH, fill: C_GRAY_BAR, font: "Helvetica-Bold", size: 9, color: C_INK },
          ], { pad: 5, borderColor: C_GRAY_BAR });
          labelRow("Intensidade/concentração", a.intensityConcentration);
          labelRow("Limite de tolerância", a.toleranceLimit);
          labelRow("Método de medição", a.measurementMethod);
          labelRow("Técnica de exposição", a.exposureTechnique);
          labelRow("EPI eficaz", a.effectiveEpi);
          labelRow("Conclusão", a.conclusion);
          gap(8);
        }
      }

      // ---------- 7 a 9 ----------
      doc.addPage();
      chapter("7");
      gap(10);
      heading1("8. EMBASAMENTO LEGAL - PORTARIA 3.214/78");
      const be = edited.get("8");
      if (be) renderBlocks(be);
      else for (const p of T.LTCAT_CHAPTERS.find((x) => x.n === "8")!.paragraphs ?? []) paragraph(p);
      heading2("8.1 Agente físico ruído — NR-15, Anexo 1");
      const half = Math.ceil(T.RUIDO_NR15.length / 2);
      const w4 = [frac(0.2), frac(0.3), frac(0.2), frac(0.3)];
      drawRow(["Nível de ruído dB(A)", "Máxima exposição diária permitida", "Nível de ruído dB(A)", "Máxima exposição diária permitida"].map((t, i) => ({ text: t, w: w4[i]!, font: "Helvetica-Bold", size: 8, fill: C_GRAY_BAR, color: C_INK, align: "center" as const })), { borderColor: C_GRAY_BAR, pad: 4 });
      for (let i = 0; i < half; i++) {
        const l = T.RUIDO_NR15[i]!;
        const r = T.RUIDO_NR15[i + half];
        drawRow([
          { text: String(l[0]), w: w4[0]!, align: "center", size: 8.5 }, { text: l[1], w: w4[1]!, align: "center", size: 8.5 },
          { text: r ? String(r[0]) : "", w: w4[2]!, align: "center", size: 8.5 }, { text: r ? r[1] : "", w: w4[3]!, align: "center", size: 8.5 },
        ], { pad: 4 });
      }
      gap(6);
      doc.font("Helvetica-Oblique").fontSize(9).fillColor(C_BODY).text(`“${T.RUIDO_NOTA}”`, MARGIN, doc.y, { width: CONTENT_WIDTH, align: "justify" });
      gap(12);
      heading2("8.2 Demais agentes insalubres");
      paragraph("O limite de tolerância e os graus de insalubridade dos demais agentes são os estabelecidos pela NR-15 e seus anexos, conforme a lista abaixo:");
      drawRow([{ text: "RISCO ANALISADO", w: frac(0.55), font: "Helvetica-Bold", size: 8.5, fill: C_GRAY_BAR }, { text: "NORMA UTILIZADA", w: frac(0.45), font: "Helvetica-Bold", size: 8.5, fill: C_GRAY_BAR }], { borderColor: C_GRAY_BAR, pad: 4 });
      for (const [risk, norma] of T.DEMAIS_AGENTES) drawRow([{ text: risk, w: frac(0.55), size: 8.5 }, { text: norma, w: frac(0.45), size: 8.5 }], { pad: 4 });
      gap(14);
      chapter("9");

      // ---------- 10 responsabilidade técnica ----------
      doc.addPage();
      heading1("10. RESPONSABILIDADE TÉCNICA");
      paragraph("O profissional abaixo assinado é o responsável técnico pela elaboração deste laudo, cabendo à empresa a responsabilidade pela implementação.");
      gap(40);
      doc.font("Helvetica-Bold").fontSize(10.5).fillColor(C_BODY).text("Responsável Técnico pelo Documento:", MARGIN, doc.y, { width: CONTENT_WIDTH });
      gap(50);
      const sig = (lines: string[]) => {
        ensureSpace(80);
        const y = doc.y;
        doc.moveTo(MARGIN + 60, y).lineTo(PAGE_WIDTH - MARGIN - 60, y).lineWidth(0.6).strokeColor(C_INK).stroke();
        doc.font("Helvetica").fontSize(9.5).fillColor(C_BODY);
        let yy = y + 5;
        for (const l of lines.filter(Boolean)) {
          doc.text(nfc(l), MARGIN, yy, { width: CONTENT_WIDTH, align: "center" });
          yy = doc.y + 2;
        }
        doc.y = yy;
      };
      const reg = [ltcat.technicalResponsibleCouncil, ltcat.technicalResponsibleRegistry].filter(Boolean).join(" ") + (ltcat.technicalResponsibleUf ? `/${ltcat.technicalResponsibleUf}` : "");
      sig([nfc(ltcat.technicalResponsibleName).toUpperCase() || `RESPONSÁVEL TÉCNICO: ${T.PENDENTE.toUpperCase()}`, nfc(ltcat.technicalResponsibleSpecialty).toUpperCase(), reg || `Registro profissional: ${T.PENDENTE}`, ltcat.artNumber ? `ART ${ltcat.artNumber}` : ""]);
      doc.font("Helvetica").fontSize(8).fillColor(C_MUTED).text(`Elaborado em ${fmtDate(ltcat.issuedAt)}. Documento sem assinatura até a validação do responsável técnico.`, MARGIN, doc.y + 6, { width: CONTENT_WIDTH, align: "center" });
      gap(50);
      doc.font("Helvetica-Bold").fontSize(10.5).fillColor(C_BODY).text("Responsável pela empresa", MARGIN, doc.y, { width: CONTENT_WIDTH });
      gap(46);
      sig([nfc(ltcat.companyResponsibleName), nfc(ltcat.companyResponsibleRole), legalName.toUpperCase()]);

      // ---------- pendências ----------
      if (data.pending.length) {
        gap(24);
        ensureSpace(80);
        bar("PENDÊNCIAS PARA VALIDAÇÃO DO RESPONSÁVEL TÉCNICO");
        for (const p of data.pending) drawRow([{ text: `• ${p}`, w: CONTENT_WIDTH, size: 8.5 }], { pad: 5 });
      }

      // ---------- 11 anexos ----------
      doc.addPage();
      heading1("11. ANEXOS");
      bullets(T.ANEXOS);

      // números de página no sumário
      doc.switchToPage(tocPageIndex);
      for (const e of tocY) {
        const pg = sectionPage.get(e.key);
        if (!pg) continue;
        doc.page.margins.bottom = 0;
        doc.font("Helvetica").fontSize(10.5).fillColor(C_BODY).text(String(pg), MARGIN, e.y, { width: CONTENT_WIDTH, align: "right", lineBreak: false });
      }
      doc.flushPages();
      doc.end();
    });
  }
}
