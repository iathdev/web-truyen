import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import { ModerationBadge } from "@/components/manage/Badges";

export const metadata = { title: "Quản lý truyện đăng" };

export default async function Page() {
  const user = await requireUser("UPLOADER", "/quan-ly");
  const stories = await prisma.story.findMany({
    where: { uploaderId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, slug: true, status: true, moderation: true, chapterCount: true, views: true, updatedAt: true },
  });
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="box p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold">Truyện của tôi</h1>
          <Link href="/quan-ly/truyen/moi" className="btn-primary ml-auto">+ Đăng truyện mới</Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="table-cards w-full text-sm">
            <thead className="border-b border-line text-left text-muted">
              <tr>
                <th className="py-2">Tên truyện</th>
                <th>Duyệt</th>
                <th>Trạng thái</th>
                <th className="text-right">Chương</th>
                <th className="text-right">Lượt xem</th>
                <th className="text-right">Sửa lúc</th>
                <th></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {stories.map((s) => (
                <tr key={s.id}>
                  <td className="py-2 pr-2 font-medium"><Link href={`/${s.slug}`} className="hover:text-brand-600">{s.title}</Link></td>
                  <td><ModerationBadge m={s.moderation} /></td>
                  <td>{s.status === "COMPLETED" ? "Hoàn thành" : "Đang ra"}</td>
                  <td className="text-right" data-label="Chương">{s.chapterCount}</td>
                  <td className="text-right" data-label="Xem">{s.views}</td>
                  <td className="text-right text-muted" data-label="Sửa">{timeAgo(s.updatedAt)}</td>
                  <td className="cell-actions whitespace-nowrap pl-3 text-right">
                    <Link href={`/quan-ly/truyen/${s.id}`} className="text-brand-600 hover:underline">Quản lý</Link>
                    {" · "}
                    <Link href={`/quan-ly/truyen/${s.id}/chuong/moi`} className="text-brand-600 hover:underline">+ Chương</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!stories.length && <p className="py-8 text-center text-muted">Bạn chưa đăng truyện nào.</p>}
        </div>
      </div>
    </div>
  );
}
