import type { Moderation } from "@prisma/client";

export function ModerationBadge({ m }: { m: Moderation }) {
  const map = {
    APPROVED: ["Đã duyệt", "bg-brand-100 text-brand-700"],
    PENDING: ["Chờ duyệt", "bg-amber-100 text-amber-800"],
    REJECTED: ["Từ chối", "bg-red-100 text-red-700"],
  } as const;
  const [label, cls] = map[m];
  return <span className={`tag ${cls}`}>{label}</span>;
}
