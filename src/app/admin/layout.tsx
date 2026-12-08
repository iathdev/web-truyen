import Link from "next/link";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Quản trị" };

const TABS = [
  { href: "/admin", label: "Tổng quan & duyệt" },
  { href: "/admin/truyen", label: "Truyện" },
  { href: "/admin/nguoi-dung", label: "Người dùng" },
  { href: "/admin/the-loai", label: "Thể loại" },
  { href: "/admin/binh-luan", label: "Bình luận" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireUser("ADMIN", "/admin");
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <nav className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className="btn-ghost">{t.label}</Link>
        ))}
        <Link href="/quan-ly/truyen/moi" className="btn-primary ml-auto">+ Đăng truyện</Link>
      </nav>
      {children}
    </div>
  );
}
