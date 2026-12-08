import { prisma } from "@/lib/db";
import { deleteGenre, saveGenre } from "@/app/actions/admin";
import ConfirmButton from "@/components/manage/ConfirmButton";

export default async function Page() {
  const genres = await prisma.genre.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { stories: true } } } });
  return (
    <section className="box p-4">
      <h2 className="section-title mb-3">Thêm thể loại</h2>
      <form action={saveGenre} className="mb-6 flex flex-wrap gap-2">
        <input name="name" placeholder="Tên thể loại" className="input max-w-48" required />
        <input name="description" placeholder="Mô tả ngắn" className="input max-w-md" />
        <button className="btn-primary">Thêm</button>
      </form>
      <h2 className="section-title mb-2">Danh sách ({genres.length})</h2>
      <ul className="divide-y divide-line">
        {genres.map((g) => (
          <li key={g.id} className="flex flex-wrap items-center gap-2 py-2">
            <form action={saveGenre} className="flex flex-1 flex-wrap gap-2">
              <input type="hidden" name="id" value={g.id} />
              <input name="name" defaultValue={g.name} className="input max-w-48" />
              <input name="description" defaultValue={g.description} className="input max-w-md" />
              <button className="btn-ghost">Lưu</button>
            </form>
            <span className="text-sm text-muted">{g._count.stories} truyện</span>
            <form action={deleteGenre.bind(null, g.id)}>
              <ConfirmButton message={`Xóa thể loại “${g.name}”? Truyện sẽ không bị xóa.`} className="text-sm text-red-600 hover:underline">Xóa</ConfirmButton>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
