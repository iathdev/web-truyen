import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { setRole, toggleBan } from "@/app/actions/admin";
import { timeAgo } from "@/lib/format";
import type { Role } from "@prisma/client";

const ROLES: { r: Role; label: string }[] = [
  { r: "READER", label: "Độc giả" },
  { r: "UPLOADER", label: "Người đăng" },
  { r: "ADMIN", label: "Admin" },
];

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await getCurrentUser();
  const q = ((await searchParams).q ?? "").trim();
  const users = await prisma.user.findMany({
    where: q ? { OR: [{ username: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { displayName: { contains: q, mode: "insensitive" } }] } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { stories: true, comments: true } } },
  });
  return (
    <section className="box p-4">
      <form className="mb-3 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Tìm tên, email…" className="input max-w-xs" />
        <button className="btn-primary">Tìm</button>
      </form>
      <div className="overflow-x-auto">
        <table className="table-cards w-full text-sm">
          <thead className="border-b border-line text-left text-muted">
            <tr><th className="py-2">Người dùng</th><th>Vai trò</th><th className="text-right">Truyện</th><th className="text-right">B.luận</th><th className="text-right">Tham gia</th><th></th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className={u.banned ? "opacity-50" : ""}>
                <td className="py-2">
                  <b>{u.displayName}</b> <span className="text-muted">@{u.username}</span>
                  <p className="text-xs text-muted">{u.email}</p>
                </td>
                <td>
                  {u.id === me?.id ? (
                    <span className="text-muted">Bạn (Admin)</span>
                  ) : (
                    <div className="flex gap-1">
                      {ROLES.map(({ r, label }) => (
                        <form key={r} action={setRole.bind(null, u.id, r)}>
                          <button className={`rounded px-2 py-0.5 text-xs ${u.role === r ? "bg-brand-600 text-white" : "border border-line"}`}>{label}</button>
                        </form>
                      ))}
                    </div>
                  )}
                </td>
                <td className="text-right" data-label="Truyện">{u._count.stories}</td>
                <td className="text-right" data-label="B.luận">{u._count.comments}</td>
                <td className="text-right text-muted" data-label="Tham gia">{timeAgo(u.createdAt)}</td>
                <td className="cell-actions pl-3 text-right">
                  {u.id !== me?.id && (
                    <form action={toggleBan.bind(null, u.id)}>
                      <button className={`text-xs ${u.banned ? "text-brand-600" : "text-red-600"} hover:underline`}>{u.banned ? "Mở khóa" : "Khóa"}</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
