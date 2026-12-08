import Link from "next/link";
import { getRanking, type RankPeriod } from "@/lib/queries";
import Cover from "@/components/Cover";
import { formatNumber, ratingAvg } from "@/lib/format";

export const metadata = { title: "Bảng xếp hạng truyện" };

const TABS: { k: RankPeriod; label: string }[] = [
  { k: "ngay", label: "Hôm nay" },
  { k: "tuan", label: "Tuần" },
  { k: "thang", label: "Tháng" },
  { k: "tat-ca", label: "Mọi thời đại" },
];

export default async function Page({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const want = (await searchParams).k;
  const k = (TABS.find((t) => t.k === want)?.k ?? "tuan") as RankPeriod;
  const rows = await getRanking(k, 50);
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="box p-4">
        <h1 className="section-title">Bảng xếp hạng</h1>
        <div className="mt-3 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <Link key={t.k} href={`/xep-hang?k=${t.k}`} className={t.k === k ? "btn-primary" : "btn-ghost"}>
              {t.label}
            </Link>
          ))}
        </div>
        <ol className="mt-4 divide-y divide-line">
          {rows.map(({ story: s, periodViews }, i) => (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <span className={`w-8 text-center text-xl font-bold ${i < 3 ? "text-brand-600" : "text-muted"}`}>{i + 1}</span>
              <Link href={`/${s.slug}`} className="w-12 shrink-0"><Cover title={s.title} src={s.cover} /></Link>
              <div className="min-w-0 flex-1">
                <Link href={`/${s.slug}`} className="font-semibold hover:text-brand-600">{s.title}</Link>
                <p className="text-sm text-muted">
                  {s.author.name} · {s.chapterCount} chương · ★ {ratingAvg(s.ratingSum, s.ratingCount) || "–"}
                </p>
              </div>
              <span className="text-sm text-muted">👁 {formatNumber(periodViews)}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
