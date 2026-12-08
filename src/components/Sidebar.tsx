import Link from "next/link";
import { getGenres, getRanking } from "@/lib/queries";
import { formatNumber } from "@/lib/format";

export default async function Sidebar() {
  const [genres, top] = await Promise.all([getGenres(), getRanking("tuan", 10)]);
  return (
    <aside className="space-y-5">
      <div className="box p-4">
        <h2 className="section-title mb-3">Thể loại</h2>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm">
          {genres.map((g) => (
            <Link key={g.id} href={`/the-loai/${g.slug}`} className="py-0.5 hover:text-brand-600">
              {g.name}
            </Link>
          ))}
        </div>
      </div>
      <div className="box p-4">
        <h2 className="section-title mb-3">
          Top tuần <Link href="/xep-hang?k=tuan" className="ml-auto text-xs font-normal normal-case">Xem thêm</Link>
        </h2>
        <ol className="space-y-2 text-sm">
          {top.map(({ story, periodViews }, i) => (
            <li key={story.id} className="flex items-start gap-2">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  i < 3 ? "bg-brand-600 text-white" : "bg-line text-muted"
                }`}
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <Link href={`/${story.slug}`} className="line-clamp-1 font-medium hover:text-brand-600">
                  {story.title}
                </Link>
                <p className="text-xs text-muted">👁 {formatNumber(periodViews)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
