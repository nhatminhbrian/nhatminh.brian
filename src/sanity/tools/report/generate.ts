/**
 * Builds the three achievement reports from one list of entries:
 * - Đoàn (.docx): fills the Youth Union's own template, keeping its fonts and table borders.
 * - Hội (.xlsx): fills the Student Association's scoring sheet.
 * - SV5T (.docx): rebuilds Phụ lục 2 of the "Sinh viên 5 tốt" package (no editable template was issued).
 * Pure functions: they take template bytes and data and return file bytes, so they run in the
 * Studio (browser) and in Node tests alike.
 */
import JSZip from 'jszip';

export type Profile = {
  name: string; gender: string; birthDate: string; birthPlace: string; hometown: string;
  ethnicity: string; religion: string; education: string; languages: string; occupation: string;
  address: string; phone: string; email: string; position: string;
  studentId: string; unit: string; yearOfStudy: string; classInfo: string; membership: string;
};

export type DoanSection = 'hoatDong' | 'khenThuong' | '';
export type HoiSection = 'hocTap' | 'daoDuc' | 'congTac' | 'khenThuong' | '';
export type Sv5tSection = 'daoDuc' | 'hocTap' | 'theLuc' | 'tinhNguyen' | 'hoiNhap' | 'khac' | '';

export type Entry = {
  id: string;
  title: string;
  time: string; // as printed, e.g. 03/2026 or 01/2026 - 05/2026
  year: string; // for the Đoàn awards table
  role: string;
  desc: string; // scale / organiser
  evidence: string; // URL
  doan: { on: boolean; section: DoanSection };
  hoi: { on: boolean; section: HoiSection; points: number };
  sv5t: { on: boolean; section: Sv5tSection; priority: 'batBuoc' | 'uuTien' };
};

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

/* ───────────── shared helpers ───────────── */

const today = (d = new Date()) => {
  const p = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return { d: g('day'), m: g('month'), y: g('year') };
};

/* ───────────── Đoàn (.docx, filled template) ───────────── */

function el(doc: Document, name: string) {
  return doc.createElementNS(W, `w:${name}`);
}

/** A run that copies the formatting (rPr) of `model`, holding text with optional line breaks. */
function run(doc: Document, model: Element | null, text: string, bold?: boolean) {
  const r = el(doc, 'r');
  const rPr = model?.getElementsByTagNameNS(W, 'rPr')[0];
  if (rPr) {
    const c = rPr.cloneNode(true) as Element;
    if (bold !== undefined) {
      for (const n of ['b', 'bCs']) {
        const old = c.getElementsByTagNameNS(W, n)[0];
        if (old) c.removeChild(old);
        if (bold) { const b = el(doc, n); b.setAttributeNS(W, 'w:val', '1'); c.insertBefore(b, c.firstChild); }
      }
    }
    r.appendChild(c);
  }
  text.split('\n').forEach((line, i) => {
    if (i) r.appendChild(el(doc, 'br'));
    const t = el(doc, 't');
    t.setAttribute('xml:space', 'preserve');
    t.appendChild(doc.createTextNode(line));
    r.appendChild(t);
  });
  return r;
}

const paraText = (p: Element) =>
  Array.from(p.getElementsByTagNameNS(W, '*'))
    .map((n) => (n.localName === 't' ? n.textContent ?? '' : n.localName === 'tab' ? '\t' : ''))
    .join('');

/** Replace a paragraph's runs with `segments` (tabs kept as w:tab), keeping pPr and the first run's style. */
function setPara(doc: Document, p: Element, text: string, bold?: boolean) {
  const model = p.getElementsByTagNameNS(W, 'r')[0] ?? null;
  for (const r of Array.from(p.getElementsByTagNameNS(W, 'r'))) r.parentNode?.removeChild(r);
  text.split('\t').forEach((seg, i) => {
    if (i) { const r = run(doc, model, ''); r.removeChild(r.lastChild!); r.appendChild(el(doc, 'tab')); p.appendChild(r); }
    if (seg) p.appendChild(run(doc, model, seg, bold));
  });
}

function setCell(doc: Document, tc: Element, text: string) {
  const ps = Array.from(tc.getElementsByTagNameNS(W, 'p'));
  ps.slice(1).forEach((p) => p.parentNode?.removeChild(p));
  setPara(doc, ps[0], text);
}

/** Keep the header row, then one cloned row per item (the first data row is the style model). */
function fillTable(doc: Document, tbl: Element, rows: string[][]) {
  const trs = Array.from(tbl.getElementsByTagNameNS(W, 'tr'));
  const model = trs[1];
  trs.slice(1).forEach((tr) => tr.parentNode?.removeChild(tr));
  const data = rows.length ? rows : [model ? Array.from(model.getElementsByTagNameNS(W, 'tc')).map(() => '') : []];
  for (const cells of data) {
    const tr = model.cloneNode(true) as Element;
    const tcs = Array.from(tr.getElementsByTagNameNS(W, 'tc'));
    tcs.forEach((tc, i) => setCell(doc, tc, cells[i] ?? ''));
    tbl.appendChild(tr);
  }
}

export async function buildDoan(template: ArrayBuffer, profile: Profile, entries: Entry[]) {
  const zip = await JSZip.loadAsync(template);
  const xml = await zip.file('word/document.xml')!.async('string');
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const body = doc.getElementsByTagNameNS(W, 'body')[0];

  // I. Sơ lược lý lịch: "label:" segments get their value appended, tabs between labels kept
  const values: [RegExp, string][] = [
    [/^\d+\.\s*Họ và tên:/, profile.name], [/^Giới tính:/, profile.gender], [/^\d+\.\s*Ngày sinh:/, profile.birthDate],
    [/^\d+\.\s*Nơi sinh:/, profile.birthPlace], [/^\d+\.\s*Quê quán:/, profile.hometown], [/^\d+\.\s*Dân tộc:/, profile.ethnicity],
    [/^Tôn giáo:/, profile.religion], [/^\d+\.\s*Trình độ học vấn:/, profile.education], [/^Ngoại ngữ:/, profile.languages],
    [/^\d+\.\s*Nghề nghiệp hiện nay:/, profile.occupation], [/^\d+\.\s*Chỗ ở hiện nay:/, profile.address],
    [/^\d+\.\s*Số điện thoại:/, profile.phone], [/^Email:/, profile.email], [/^\d+\.\s*Chức vụ hiện nay:/, profile.position || 'N/A'],
  ];
  for (const p of Array.from(body.getElementsByTagNameNS(W, 'p'))) {
    if (p.parentNode !== body) continue;
    const txt = paraText(p);
    if (!/^\d+\.\s/.test(txt) || !txt.includes(':')) continue;
    const segs = txt.split('\t').map((seg) => {
      const s = seg.trim();
      const hit = values.find(([re]) => re.test(s));
      return hit ? `${s.replace(/:.*$/, ':')} ${hit[1]}`.trimEnd() : seg;
    });
    // one tab is enough once the first value fills the space the blank line reserved
    const out = segs.filter((s, i) => s !== '' || i === 0).join('\t\t');
    setPara(doc, p, out);
  }

  const tables = Array.from(body.getElementsByTagNameNS(W, 'tbl')).filter((t) => t.parentNode === body);
  const [head, activity, awards, sign] = tables;

  // date line in the heading table
  const t = today();
  for (const p of Array.from(head.getElementsByTagNameNS(W, 'p'))) {
    if (paraText(p).includes('Hà Nội, ngày')) setPara(doc, p, `Hà Nội, ngày ${t.d} tháng ${t.m} năm ${t.y}`);
  }

  const acts = entries.filter((e) => e.doan.on && e.doan.section === 'hoatDong');
  fillTable(doc, activity, acts.map((e, i) => [String(i + 1), e.time, e.title, e.role]));
  const aw = entries.filter((e) => e.doan.on && e.doan.section === 'khenThuong');
  fillTable(doc, awards, aw.map((e) => [e.year, e.title]));

  // signature: the template already leaves blank lines under "NGƯỜI BÁO CÁO"; the last one gets the name,
  // styled like the title line (bold, centred, Times New Roman)
  const signCell = sign.getElementsByTagNameNS(W, 'tc')[1];
  const ps = Array.from(signCell.getElementsByTagNameNS(W, 'p'));
  const title = ps.find((p) => paraText(p).includes('NGƯỜI BÁO CÁO'));
  if (title && ps.length > 1) {
    const nameP = title.cloneNode(true) as Element;
    setPara(doc, nameP, profile.name, true);
    signCell.replaceChild(nameP, ps[ps.length - 1]);
  }

  zip.file('word/document.xml', new XMLSerializer().serializeToString(doc));
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

/* ───────────── Hội (.xlsx, filled template) ───────────── */

const HOI_COLS: Record<Exclude<HoiSection, ''>, { text: string; pts: string }> = {
  hocTap: { text: 'D8', pts: 'D9' },
  daoDuc: { text: 'F8', pts: 'F9' },
  congTac: { text: 'H8', pts: 'H9' },
  khenThuong: { text: 'K8', pts: 'K9' },
};

export function hoiBlock(e: Entry, i: number, section: HoiSection) {
  const lines = [`${i + 1}. ${e.title}:`];
  if (section === 'khenThuong') {
    lines.push(`- Thời gian nhận: ${e.time}`, `- Đơn vị cấp: ${e.desc}`);
  } else {
    lines.push(`- Thời gian tham gia: ${e.time}`, `- Vai trò trong hoạt động: ${e.role}`, `- Mô tả hoạt động (Quy mô, đơn vị tổ chức): ${e.desc}`);
  }
  lines.push(`- Minh chứng: ${e.evidence || '(bổ sung link)'}`);
  return lines.join('\n');
}

export async function buildHoi(template: ArrayBuffer, profile: Profile, entries: Entry[]) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(template);
  const ws = wb.worksheets[0];
  ws.getCell('B8').value = [
    `Họ và tên: ${profile.name}`, `Giới tính: ${profile.gender}`, `MSSV: ${profile.studentId}`, `Ngày sinh: ${profile.birthDate}`,
    `Đơn vị công tác: ${profile.unit}`, `Chức vụ hiện nay: ${profile.position || 'N/A'}`, `Email: ${profile.email}`, `Số điện thoại: ${profile.phone}`,
  ].join('\n');
  const total: string[] = [];
  for (const [section, cell] of Object.entries(HOI_COLS) as [Exclude<HoiSection, ''>, { text: string; pts: string }][]) {
    const list = entries.filter((e) => e.hoi.on && e.hoi.section === section);
    ws.getCell(cell.text).value = list.map((e, i) => hoiBlock(e, i, section)).join('\n\n');
    ws.getCell(cell.pts).value = list.reduce((s, e) => s + (Number(e.hoi.points) || 0), 0);
    total.push(cell.pts);
  }
  // the issued sheet's total skipped the Khen thưởng column (=SUM(D9:I9)); count all four
  const sum = total.reduce((s, c) => s + (Number(ws.getCell(c).value) || 0), 0);
  ws.getCell('M9').value = { formula: `SUM(${total.join(',')})`, result: sum };
  const out = await wb.xlsx.writeBuffer();
  return new Uint8Array(out as ArrayBuffer);
}

/* ───────────── SV5T (.docx, built from Phụ lục 2) ───────────── */

export const SV5T_COLS: { key: Exclude<Sv5tSection, ''>; label: string }[] = [
  { key: 'daoDuc', label: 'Đạo đức' },
  { key: 'hocTap', label: 'Học tập' },
  { key: 'theLuc', label: 'Thể lực' },
  { key: 'tinhNguyen', label: 'Tình nguyện' },
  { key: 'hoiNhap', label: 'Hội nhập' },
  { key: 'khac', label: 'Các thành tích khác' },
];

export async function buildSv5t(profile: Profile, entries: Entry[], year = today().y) {
  const d = await import('docx');
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, VerticalAlign, BorderStyle } = d;
  const FONT = 'Times New Roman';
  const tr = (text: string, o: { bold?: boolean; italics?: boolean; size?: number } = {}) => new TextRun({ text, font: FONT, size: o.size ?? 22, bold: o.bold, italics: o.italics });
  const para = (runs: InstanceType<typeof TextRun>[], align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.JUSTIFIED, after = 40) =>
    new Paragraph({ children: runs, alignment: align, spacing: { after } });
  // narrow cells: ragged-right reads better than justified text with stretched gaps
  const paraL = (runs: InstanceType<typeof TextRun>[]) => para(runs, AlignmentType.LEFT);
  const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
  const borders = { top: border, bottom: border, left: border, right: border };
  const cell = (children: InstanceType<typeof Paragraph>[], o: { span?: number; vAlign?: 'top' | 'center'; width?: number } = {}) =>
    new TableCell({ children, columnSpan: o.span, borders, verticalAlign: o.vAlign === 'center' ? VerticalAlign.CENTER : VerticalAlign.TOP, width: o.width ? { size: o.width, type: WidthType.DXA } : undefined, margins: { top: 60, bottom: 60, left: 80, right: 80 } });
  const head = (t: string) => [para([tr(t, { bold: true })], AlignmentType.CENTER, 0)];

  // numbering runs on through a column: mandatory items first, then the preferred ones
  const column = (key: Exclude<Sv5tSection, ''>) => {
    const list = entries.filter((e) => e.sv5t.on && e.sv5t.section === key);
    const must = list.filter((e) => e.sv5t.priority === 'batBuoc');
    const pref = list.filter((e) => e.sv5t.priority === 'uuTien');
    const out: InstanceType<typeof Paragraph>[] = [];
    let n = 0;
    const item = (e: Entry) => paraL([tr(`${++n}. ${e.title}${e.role ? ` (${e.role})` : ''}`), ...(e.time ? [tr(` (${e.time})`, { italics: true })] : []), tr('.')]);
    if (must.length) { out.push(paraL([tr('Tiêu chí bắt buộc:', { bold: true })])); must.forEach((e) => out.push(item(e))); }
    if (pref.length) { out.push(paraL([tr('Tiêu chí ưu tiên:', { bold: true })])); pref.forEach((e) => out.push(item(e))); }
    return out.length ? out : [para([tr('')])];
  };

  const info: [string, string][] = [
    ['Họ và tên', profile.name], ['Nam/Nữ', profile.gender], ['Năm sinh', profile.birthDate], ['Dân tộc', profile.ethnicity],
    ['Sinh viên năm thứ', profile.yearOfStudy], ['Lớp, khoa, trường, tỉnh', profile.classInfo], ['Chức vụ Đoàn, Hội', profile.position || 'N/A'],
    ['Đảng viên/Đoàn viên', profile.membership], ['Số điện thoại', profile.phone], ['Email', profile.email],
  ];
  const widths = [1700, 1250, 1250, 1250, 1100, 1250, 1300, 1200]; // 10300 = A4 width minus 2 x 800 margins

  const table = new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: [
        new TableCell({ children: head('Thông tin chung về sinh viên'), rowSpan: 2, borders, verticalAlign: VerticalAlign.CENTER }),
        new TableCell({ children: head('Tiêu chuẩn chung'), rowSpan: 2, borders, verticalAlign: VerticalAlign.CENTER }),
        cell(head('Thành tích'), { span: 6, vAlign: 'center' }),
      ] }),
      new TableRow({ tableHeader: true, children: SV5T_COLS.map((c) => cell(head(c.label), { vAlign: 'center' })) }),
      new TableRow({ children: [
        cell(info.map(([k, v]) => para([tr(`${k}: `, { bold: true, italics: true }), tr(v, { italics: true })], AlignmentType.LEFT)), { vAlign: 'center' }),
        cell([
          paraL([tr('1. Sinh viên năm hai trở lên đang theo học hệ đào tạo Đại học Chính quy tại Học viện Ngoại giao;')]),
          paraL([tr('2. Sinh viên thực hiện nghiêm túc bộ quy tắc ứng xử của Học viện Ngoại giao.')]),
        ]),
        ...SV5T_COLS.map((c) => cell(column(c.key))),
      ] }),
    ],
  });

  const t = today();
  // header: 4x6 photo box on the left, the title block centred beside it (as in Phụ lục 2)
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const noBorders = { top: none, bottom: none, left: none, right: none };
  const header = new Table({
    width: { size: 10300, type: WidthType.DXA },
    columnWidths: [1700, 8600],
    borders: { ...noBorders, insideHorizontal: none, insideVertical: none },
    rows: [new TableRow({ children: [
      new TableCell({ width: { size: 1700, type: WidthType.DXA }, borders: noBorders, children: [
        new Table({ width: { size: 1500, type: WidthType.DXA }, columnWidths: [1500], rows: [new TableRow({ height: { value: 2260, rule: 'exact' as never }, children: [cell([para([tr('Ảnh 4x6')], AlignmentType.CENTER)], { vAlign: 'center', width: 1500 })] })] }),
        para([tr('')], AlignmentType.LEFT, 0),
      ] }),
      new TableCell({ width: { size: 8600, type: WidthType.DXA }, borders: noBorders, verticalAlign: VerticalAlign.CENTER, children: [
        para([tr('BÁO CÁO THÀNH TÍCH', { bold: true, size: 26 })], AlignmentType.CENTER, 0),
        para([tr('ĐỀ NGHỊ CÔNG NHẬN DANH HIỆU SINH VIÊN 5 TỐT CẤP HỌC VIỆN', { bold: true, size: 26 })], AlignmentType.CENTER, 0),
        para([tr(`Năm ${year}`, { bold: true, size: 26 })], AlignmentType.CENTER, 0),
      ] }),
    ] })],
  });

  const docx = new Document({
    creator: profile.name,
    title: 'Báo cáo thành tích Sinh viên 5 tốt',
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 800, right: 800 } } },
      children: [
        header,
        para([tr('')], AlignmentType.LEFT, 120),
        table,
        para([tr('')]),
        para([tr(`Hà Nội, ngày ${t.d} tháng ${t.m} năm ${t.y}`, { italics: true })], AlignmentType.RIGHT, 0),
        para([tr('Người báo cáo', { bold: true })], AlignmentType.RIGHT, 900),
        para([tr(profile.name, { bold: true })], AlignmentType.RIGHT),
      ],
    }],
  });
  return new Uint8Array(await (await Packer.toBlob(docx)).arrayBuffer());
}
