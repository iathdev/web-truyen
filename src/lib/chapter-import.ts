export type ParsedChapter = { number: number; title: string; content: string };

const HEADING = /^\s*(?:chương|chuong|chapter|hồi|hoi)\s+(\d+)\s*[:.\-–—]?\s*(.*)$/i;

/** Tách văn bản dài thành các chương theo dòng "Chương 12: Tên chương". */
export function splitChapters(text: string): ParsedChapter[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const out: ParsedChapter[] = [];
  let cur: ParsedChapter | null = null;
  const body: string[] = [];
  const flush = () => {
    if (cur) {
      cur.content = body.join("\n").replace(/\n{3,}/g, "\n\n").trim();
      if (cur.content) out.push(cur);
    }
    body.length = 0;
  };
  for (const line of lines) {
    const m = HEADING.exec(line);
    if (m && line.trim().length < 200) {
      flush();
      const number = Number(m[1]);
      const name = m[2].trim();
      cur = { number, title: name ? `Chương ${number}: ${name}` : `Chương ${number}`, content: "" };
    } else if (cur) {
      body.push(line);
    }
  }
  flush();
  return out;
}
