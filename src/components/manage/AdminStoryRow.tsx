import Link from "next/link";
import type { Moderation } from "@prisma/client";
import { setModeration, toggleHot } from "@/app/actions/admin";
import { ModerationBadge } from "./Badges";

export default function AdminStoryRow({
  s,
}: {
  s: { id: number; title: string; slug: string; moderation: Moderation; hot: boolean; chapterCount: number; views: number; uploader: { displayName: string }; author: { name: string } };
}) {
  return (
    <tr>
      <td className="py-2 pr-2">
        <Link href={`/${s.slug}`} className="font-medium hover:text-brand-600">{s.title}</Link>
        <p className="text-xs text-muted">{s.author.name} · đăng bởi {s.uploader.displayName}</p>
      </td>
      <td><ModerationBadge m={s.moderation} /></td>
      <td className="text-right" data-label="Chương">{s.chapterCount}</td>
      <td className="text-right" data-label="Xem">{s.views}</td>
      <td className="cell-actions whitespace-nowrap pl-3 text-right text-sm">
        <div className="flex flex-wrap justify-end gap-1">
          {s.moderation !== "APPROVED" && (
            <form action={setModeration.bind(null, s.id, "APPROVED")}><button className="btn-primary px-2 py-1 text-xs">Duyệt</button></form>
          )}
          {s.moderation !== "REJECTED" && (
            <form action={setModeration.bind(null, s.id, "REJECTED")}><button className="btn-ghost px-2 py-1 text-xs">Từ chối</button></form>
          )}
          <form action={toggleHot.bind(null, s.id)}>
            <button className={`btn-ghost px-2 py-1 text-xs ${s.hot ? "text-red-600" : ""}`}>{s.hot ? "🔥 Bỏ hot" : "Đặt hot"}</button>
          </form>
          <Link href={`/quan-ly/truyen/${s.id}`} className="btn-ghost px-2 py-1 text-xs">Sửa</Link>
        </div>
      </td>
    </tr>
  );
}
