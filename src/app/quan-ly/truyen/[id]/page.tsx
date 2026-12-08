import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getGenres } from "@/lib/queries";
import { timeAgo } from "@/lib/format";
import { deleteChapter, deleteStory, updateStory } from "@/app/actions/manage";
import StoryForm from "@/components/manage/StoryForm";
import ConfirmButton from "@/components/manage/ConfirmButton";
import { ModerationBadge } from "@/components/manage/Badges";
import Pagination from "@/components/Pagination";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string; moi?: string }> };

export default async function Page({ params, searchParams }: Props) {
  const id = Number((await params).id);
  const user = await requireUser("UPLOADER", `/quan-ly/truyen/${id}`);
  const story = await prisma.story.findUnique({ where: { id }, include: { author: true, genres: true } });
  if (!story || (story.uploaderId !== user.id && user.role !== "ADMIN")) notFound();
  const sp = await searchParams;
  const per = 100;
  const totalPages = Math.max(1, Math.ceil(story.chapterCount / per));
  const page = Math.min(totalPages, Number(sp.page) || 1);
  const [genres, chapters] = await Promise.all([
    getGenres(),
    prisma.chapter.findMany({
      where: { storyId: id },
      orderBy: { number: "desc" },
      skip: (page - 1) * per,
      take: per,
      select: { id: true, number: true, title: true, views: true, updatedAt: true },
    }),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <p className="text-sm"><Link href="/quan-ly" className="text-brand-600">‹ Truyện của tôi</Link></p>
      {sp.moi && (
        <p className="rounded border border-brand-100 bg-brand-50 p-3 text-sm">
          Đã tạo truyện. Giờ hãy <Link href={`/quan-ly/truyen/${id}/chuong/moi`} className="font-semibold text-brand-600 underline">viết chương đầu tiên</Link> hoặc{" "}
          <Link href={`/quan-ly/truyen/${id}/nhap`} className="font-semibold text-brand-600 underline">nhập nhiều chương từ file</Link>.
        </p>
      )}

      <section className="box p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold">{story.title}</h1>
          <ModerationBadge m={story.moderation} />
          <Link href={`/${story.slug}`} className="ml-auto text-sm text-brand-600 hover:underline">Xem trang truyện ↗</Link>
        </div>
        <StoryForm
          action={updateStory.bind(null, id)}
          genres={genres}
          submitLabel="Lưu thay đổi"
          initial={{
            title: story.title,
            author: story.author.name,
            description: story.description,
            status: story.status,
            cover: story.cover,
            genreIds: story.genres.map((g) => g.id),
          }}
        />
      </section>

      <section className="box p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold">Chương ({story.chapterCount})</h2>
          <Link href={`/quan-ly/truyen/${id}/nhap`} className="btn-ghost ml-auto">⇪ Nhập hàng loạt</Link>
          <Link href={`/quan-ly/truyen/${id}/chuong/moi`} className="btn-primary">+ Thêm chương</Link>
        </div>
        <table className="w-full text-sm">
          <tbody className="divide-y divide-line">
            {chapters.map((c) => (
              <tr key={c.id}>
                <td className="py-1.5">{c.title}</td>
                <td className="hidden text-right text-muted sm:table-cell">👁 {c.views}</td>
                <td className="hidden text-right text-muted sm:table-cell">{timeAgo(c.updatedAt)}</td>
                <td className="whitespace-nowrap pl-3 text-right">
                  <Link href={`/quan-ly/truyen/${id}/chuong/${c.id}`} className="text-brand-600 hover:underline">Sửa</Link>
                  <form action={deleteChapter.bind(null, id, c.id)} className="inline">
                    {" · "}
                    <ConfirmButton message={`Xóa ${c.title}?`} className="text-red-600 hover:underline">Xóa</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalPages={totalPages} href={(p) => `/quan-ly/truyen/${id}?page=${p}`} />
      </section>

      <section className="box border-red-200 p-5">
        <h2 className="font-bold text-red-700">Xóa truyện</h2>
        <p className="mb-3 text-sm text-muted">Xóa vĩnh viễn truyện cùng toàn bộ chương, bình luận, lượt theo dõi. Không thể hoàn tác.</p>
        <form action={deleteStory.bind(null, id)}>
          <ConfirmButton message={`Xóa vĩnh viễn “${story.title}” và ${story.chapterCount} chương? Không thể hoàn tác.`} className="btn-danger">
            Xóa truyện
          </ConfirmButton>
        </form>
      </section>
    </div>
  );
}
