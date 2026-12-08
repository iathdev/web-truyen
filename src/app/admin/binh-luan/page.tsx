import Link from "next/link";
import { prisma } from "@/lib/db";
import { removeComment, toggleCommentHidden } from "@/app/actions/admin";
import { timeAgo } from "@/lib/format";
import ConfirmButton from "@/components/manage/ConfirmButton";

export default async function Page() {
  const comments = await prisma.comment.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: { select: { displayName: true, username: true } },
      story: { select: { title: true, slug: true } },
      chapter: { select: { number: true } },
    },
  });
  return (
    <section className="box p-4">
      <h2 className="section-title mb-2">Bình luận mới nhất</h2>
      {!comments.length && <p className="py-6 text-center text-muted">Chưa có bình luận.</p>}
      <ul className="divide-y divide-line">
        {comments.map((c) => (
          <li key={c.id} className={`py-3 text-sm ${c.hidden ? "opacity-50" : ""}`}>
            <div className="flex flex-wrap items-center gap-2">
              <b>{c.user.displayName}</b>
              <span className="text-muted">trong</span>
              <Link href={c.chapter ? `/${c.story.slug}/chuong-${c.chapter.number}` : `/${c.story.slug}`} className="text-brand-600 hover:underline">
                {c.story.title}{c.chapter ? ` – chương ${c.chapter.number}` : ""}
              </Link>
              <span className="text-xs text-muted">{timeAgo(c.createdAt)}</span>
              <div className="ml-auto flex gap-3">
                <form action={toggleCommentHidden.bind(null, c.id)}>
                  <button className="text-xs hover:underline">{c.hidden ? "Hiện lại" : "Ẩn"}</button>
                </form>
                <form action={removeComment.bind(null, c.id)}>
                  <ConfirmButton message="Xóa bình luận này?" className="text-xs text-red-600 hover:underline">Xóa</ConfirmButton>
                </form>
              </div>
            </div>
            <p className="mt-1 whitespace-pre-line">{c.content}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
