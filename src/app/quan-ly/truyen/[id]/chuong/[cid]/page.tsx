import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { saveChapter } from "@/app/actions/manage";
import ChapterForm from "@/components/manage/ChapterForm";

export default async function Page({ params }: { params: Promise<{ id: string; cid: string }> }) {
  const p = await params;
  const id = Number(p.id);
  const cid = Number(p.cid);
  const user = await requireUser("UPLOADER", `/quan-ly/truyen/${id}`);
  const story = await prisma.story.findUnique({ where: { id } });
  const chapter = await prisma.chapter.findUnique({ where: { id: cid } });
  if (!story || !chapter || chapter.storyId !== id || (story.uploaderId !== user.id && user.role !== "ADMIN")) notFound();
  const shortTitle = chapter.title.replace(/^chương\s+\d+\s*[:.\-–—]?\s*/i, "");
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <p className="mb-3 text-sm"><Link href={`/quan-ly/truyen/${id}`} className="text-brand-600">‹ {story.title}</Link></p>
      <div className="box p-5">
        <h1 className="mb-4 text-xl font-bold">Sửa {chapter.title}</h1>
        <ChapterForm
          action={saveChapter.bind(null, id, cid)}
          initial={{ number: chapter.number, title: shortTitle, content: chapter.content, isNew: false }}
        />
      </div>
    </div>
  );
}
