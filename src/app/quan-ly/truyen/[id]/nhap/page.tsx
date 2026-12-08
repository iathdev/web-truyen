import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { importChapters } from "@/app/actions/manage";
import ImportForm from "@/components/manage/ImportForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const user = await requireUser("UPLOADER", `/quan-ly/truyen/${id}/nhap`);
  const story = await prisma.story.findUnique({ where: { id } });
  if (!story || (story.uploaderId !== user.id && user.role !== "ADMIN")) notFound();
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <p className="mb-3 text-sm"><Link href={`/quan-ly/truyen/${id}`} className="text-brand-600">‹ {story.title}</Link></p>
      <div className="box p-5">
        <h1 className="mb-4 text-xl font-bold">Nhập nhiều chương</h1>
        <ImportForm action={importChapters.bind(null, id)} />
      </div>
    </div>
  );
}
