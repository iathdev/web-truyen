import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { chapterPath, timeAgo } from "@/lib/format";
import Cover from "@/components/Cover";

export const metadata = { title: "Tủ truyện của tôi" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser("READER", "/tai-khoan");
  const tab = (await searchParams).tab === "lich-su" ? "lich-su" : "theo-doi";

  const follows =
    tab === "theo-doi"
      ? await prisma.follow.findMany({
          where: { userId: user.id },
          orderBy: { story: { lastChapterAt: "desc" } },
          include: { story: { select: { id: true, title: true, slug: true, cover: true, chapterCount: true, lastChapterAt: true, status: true } } },
        })
      : [];
  const history =
    tab === "lich-su"
      ? await prisma.readingHistory.findMany({
          where: { userId: user.id },
          orderBy: { updatedAt: "desc" },
          take: 100,
          include: { story: { select: { title: true, slug: true, cover: true, chapterCount: true } } },
        })
      : [];
  const readMap = new Map(
    (await prisma.readingHistory.findMany({ where: { userId: user.id }, select: { storyId: true, chapterNumber: true } })).map((h) => [h.storyId, h.chapterNumber]),
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="box p-4">
        <h1 className="text-xl font-bold">Xin chào, {user.displayName}</h1>
        <p className="text-sm text-muted">@{user.username} · {user.email}</p>
        <div className="mt-4 flex gap-2">
          <Link href="/tai-khoan" className={tab === "theo-doi" ? "btn-primary" : "btn-ghost"}>Truyện theo dõi</Link>
          <Link href="/tai-khoan?tab=lich-su" className={tab === "lich-su" ? "btn-primary" : "btn-ghost"}>Lịch sử đọc</Link>
        </div>

        <ul className="mt-4 divide-y divide-line">
          {tab === "theo-doi" &&
            (follows.length ? (
              follows.map(({ story: s }) => {
                const read = readMap.get(s.id);
                const unread = read ? s.chapterCount - read : s.chapterCount;
                return (
                  <li key={s.id} className="flex items-center gap-3 py-3">
                    <Link href={`/${s.slug}`} className="w-12 shrink-0"><Cover title={s.title} src={s.cover} /></Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/${s.slug}`} className="font-semibold hover:text-brand-600">{s.title}</Link>
                      <p className="text-sm text-muted">
                        {s.chapterCount} chương · cập nhật {timeAgo(s.lastChapterAt)}
                        {unread > 0 && read ? <span className="ml-2 text-red-600">({unread} chương mới)</span> : null}
                      </p>
                    </div>
                    <Link href={chapterPath(s.slug, read ?? 1)} className="btn-ghost shrink-0">
                      {read ? `Đọc tiếp C.${read}` : "Bắt đầu đọc"}
                    </Link>
                  </li>
                );
              })
            ) : (
              <p className="py-6 text-center text-muted">Bạn chưa theo dõi truyện nào.</p>
            ))}
          {tab === "lich-su" &&
            (history.length ? (
              history.map((h) => (
                <li key={h.storyId} className="flex items-center gap-3 py-3">
                  <Link href={`/${h.story.slug}`} className="w-12 shrink-0"><Cover title={h.story.title} src={h.story.cover} /></Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/${h.story.slug}`} className="font-semibold hover:text-brand-600">{h.story.title}</Link>
                    <p className="text-sm text-muted">Đã đọc tới chương {h.chapterNumber}/{h.story.chapterCount} · {timeAgo(h.updatedAt)}</p>
                  </div>
                  <Link href={chapterPath(h.story.slug, h.chapterNumber)} className="btn-ghost shrink-0">Đọc tiếp</Link>
                </li>
              ))
            ) : (
              <p className="py-6 text-center text-muted">Chưa có lịch sử đọc.</p>
            ))}
        </ul>
      </div>
    </div>
  );
}
