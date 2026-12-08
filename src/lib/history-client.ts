export type HistoryItem = { slug: string; title: string; chapter: number; at: number };
const KEY = "reading-history";

export function readHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function pushHistory(item: Omit<HistoryItem, "at">) {
  try {
    const list = readHistory().filter((h) => h.slug !== item.slug);
    list.unshift({ ...item, at: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
  } catch {}
}
