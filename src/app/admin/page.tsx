import { prisma } from "@/lib/db";
import { formatNumber } from "@/lib/format";
import AdminStoryRow from "@/components/manage/AdminStoryRow";

const storySel = {
  id: true, title: true, slug: true, moderation: true, hot: true, chapterCount: true, views: true,
  uploader: { select: { displayName: true } }, author: { select: { name: true } },
} as const;

export default async function Page() {
  const [stories, chapters, users, comments, views, pending] = await Promise.all([
    prisma.story.count(),
    prisma.chapter.count(),
    prisma.user.count(),
    prisma.comment.count(),
    prisma.story.aggregate({ _sum: { views: true } }),
    prisma.story.findMany({ where: { moderation: "PENDING" }, orderBy: { createdAt: "asc" }, select: storySel }),
  ]);
  const stats = [
    ["Truyện", stories],
    ["Chương", chapters],
    ["Người dùng", users],
    ["Bình luận", comments],
    ["Tổng lượt xem", views._sum.views ?? 0],
  ] as const;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map(([label, n]) => (
          <div key={label} className="box p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="text-2xl font-bold">{formatNumber(n)}</p>
          </div>
        ))}
      </div>
      <section className="box p-4">
        <h2 className="section-title mb-2">Truyện chờ duyệt ({pending.length})</h2>
        {pending.length ? (
          <table className="table-cards w-full text-sm"><tbody className="divide-y divide-line">{pending.map((s) => <AdminStoryRow key={s.id} s={s} />)}</tbody></table>
        ) : (
          <p className="py-6 text-center text-muted">Không có truyện nào chờ duyệt.</p>
        )}
      </section>
    </div>
  );
}
