import Link from "next/link";
import Cover from "./Cover";
import type { StoryListItem } from "@/lib/queries";
import { chapterPath, formatNumber, timeAgo } from "@/lib/format";

export default function StoryList({
  stories,
  latest,
}: {
  stories: StoryListItem[];
  latest?: Map<number, { number: number; title: string }>;
}) {
  if (!stories.length) return <p className="py-8 text-center text-muted">Chưa có truyện nào.</p>;
  return (
    <ul className="divide-y divide-line">
      {stories.map((s) => {
        const last = latest?.get(s.id);
        return (
          <li key={s.id} className="flex gap-3 py-3">
            <Link href={`/${s.slug}`} className="w-16 shrink-0">
              <Cover title={s.title} src={s.cover} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/${s.slug}`} className="font-semibold hover:text-brand-600">
                {s.title}
              </Link>
              {s.hot && <span className="tag ml-2 bg-red-100 text-red-700">Hot</span>}
              {s.status === "COMPLETED" && <span className="tag ml-1 bg-brand-100 text-brand-700">Full</span>}
              <p className="mt-0.5 text-sm text-muted">
                ✍ <Link href={`/tac-gia/${s.author.slug}`} className="hover:text-brand-600">{s.author.name}</Link>
                {" · "}
                {s.genres.slice(0, 3).map((g, i) => (
                  <span key={g.slug}>
                    {i > 0 && ", "}
                    <Link href={`/the-loai/${g.slug}`} className="hover:text-brand-600">{g.name}</Link>
                  </span>
                ))}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                👁 {formatNumber(s.views)} · {s.chapterCount} chương
              </p>
            </div>
            <div className="hidden w-48 shrink-0 text-right text-sm sm:block">
              {last && (
                <Link href={chapterPath(s.slug, last.number)} className="line-clamp-1 text-brand-600 hover:underline">
                  Chương {last.number}
                </Link>
              )}
              <p className="text-xs text-muted">{timeAgo(s.lastChapterAt)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
