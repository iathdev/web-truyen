import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import { deleteComment } from "@/app/actions/reader";
import CommentForm from "./CommentForm";

export default async function Comments({ storyId, chapterId, path }: { storyId: number; chapterId?: number; path: string }) {
  const [user, comments] = await Promise.all([
    getCurrentUser(),
    prisma.comment.findMany({
      where: { storyId, hidden: false, ...(chapterId ? { chapterId } : {}) },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { user: { select: { displayName: true, role: true } }, chapter: { select: { number: true } } },
    }),
  ]);
  return (
    <section className="box reader-box p-4">
      <h2 className="section-title mb-3">Bình luận ({comments.length})</h2>
      {user ? (
        <CommentForm storyId={storyId} chapterId={chapterId} path={path} />
      ) : (
        <p className="text-sm">
          <Link href={`/dang-nhap?next=${encodeURIComponent(path)}`} className="text-brand-600 underline">Đăng nhập</Link> để bình luận.
        </p>
      )}
      <ul className="mt-4 space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="rounded border border-line/60 p-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <b>{c.user.displayName}</b>
              {c.user.role !== "READER" && (
                <span className="tag bg-brand-100 text-brand-700">{c.user.role === "ADMIN" ? "Admin" : "Người đăng"}</span>
              )}
              {!chapterId && c.chapter && <span className="text-xs opacity-60">· chương {c.chapter.number}</span>}
              <span className="text-xs opacity-60">· {timeAgo(c.createdAt)}</span>
              {user && (user.id === c.userId || user.role === "ADMIN") && (
                <form action={deleteComment.bind(null, c.id, path)} className="ml-auto">
                  <button className="text-xs text-red-600 hover:underline">Xóa</button>
                </form>
              )}
            </div>
            <p className="mt-1 whitespace-pre-line text-sm">{c.content}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
