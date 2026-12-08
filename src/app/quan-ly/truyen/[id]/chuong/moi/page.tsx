import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { saveChapter } from "@/app/actions/manage";
import ChapterForm from "@/components/manage/ChapterForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const user = await requireUser("UPLOADER", `/quan-ly/truyen/${id}/chuong/moi`);
  const story = await prisma.story.findUnique({ where: { id } });
  if (!story || (story.uploaderId !== user.id && user.role !== "ADMIN")) notFound();
  const last = await prisma.chapter.findFirst({ where: { storyId: id }, orderBy: { number: "desc" }, select: { number: true } });
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <p className="mb-3 text-sm"><Link href={`/quan-ly/truyen/${id}`} className="text-brand-600">‹ {story.title}</Link></p>
      <div className="box p-5">
        <h1 className="mb-4 text-xl font-bold">Thêm chương mới</h1>
        <ChapterForm action={saveChapter.bind(null, id, null)} initial={{ number: (last?.number ?? 0) + 1, title: "", content: "", isNew: true }} />
      </div>
    </div>
  );
}
