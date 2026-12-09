import { prisma } from "@/lib/db";
import { toSearchKey } from "@/lib/slug";
import AdminStoryRow from "@/components/manage/AdminStoryRow";
import Pagination from "@/components/Pagination";
import type { Moderation, Prisma } from "@prisma/client";

const PER = 30;

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; m?: string; page?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const m = ["PENDING", "APPROVED", "REJECTED"].includes(sp.m ?? "") ? (sp.m as Moderation) : undefined;
  const where: Prisma.StoryWhereInput = {
    ...(q ? { searchKey: { contains: toSearchKey(q) } } : {}),
    ...(m ? { moderation: m } : {}),
  };
  const page = Number(sp.page) || 1;
  const [items, total] = await Promise.all([
    prisma.story.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PER,
      take: PER,
      select: { id: true, title: true, slug: true, moderation: true, hot: true, chapterCount: true, views: true, uploader: { select: { displayName: true } }, author: { select: { name: true } } },
    }),
    prisma.story.count({ where }),
  ]);
  return (
    <section className="box p-4">
      <form className="mb-3 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Tìm theo tên truyện / tác giả" className="input max-w-xs" />
        <select name="m" defaultValue={m ?? ""} className="input w-auto">
          <option value="">Mọi trạng thái duyệt</option>
          <option value="PENDING">Chờ duyệt</option>
          <option value="APPROVED">Đã duyệt</option>
          <option value="REJECTED">Từ chối</option>
        </select>
        <button className="btn-primary">Lọc</button>
        <span className="ml-auto self-center text-sm text-muted">{total} truyện</span>
      </form>
      <table className="table-cards w-full text-sm">
        <thead className="border-b border-line text-left text-muted">
          <tr><th className="py-2">Truyện</th><th>Duyệt</th><th className="text-right">Chương</th><th className="text-right">Xem</th><th></th></tr>
        </thead>
        <tbody className="divide-y divide-line">{items.map((s) => <AdminStoryRow key={s.id} s={s} />)}</tbody>
      </table>
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / PER))} href={(p) => `/admin/truyen?q=${encodeURIComponent(q)}&m=${m ?? ""}&page=${p}`} />
    </section>
  );
}
