"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { readHistory, type HistoryItem } from "@/lib/history-client";

export default function ReadingHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  useEffect(() => setItems(readHistory().slice(0, 6)), []);
  if (!items.length) return null;
  return (
    <section className="box p-4">
      <h2 className="section-title mb-3">Đang đọc</h2>
      <ul className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {items.map((h) => (
          <li key={h.slug} className="flex justify-between gap-2 rounded border border-line px-3 py-2">
            <Link href={`/${h.slug}`} className="line-clamp-1 font-medium hover:text-brand-600">{h.title}</Link>
            <Link href={`/${h.slug}/chuong-${h.chapter}`} className="shrink-0 text-brand-600 hover:underline">
              Đọc tiếp C.{h.chapter}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
