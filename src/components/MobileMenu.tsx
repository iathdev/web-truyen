"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

type L = { href: string; label: string };

export default function MobileMenu({
  lists,
  genres,
  user,
}: {
  lists: L[];
  genres: L[];
  user: { name: string; uploader: boolean; admin: boolean } | null;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="ml-auto md:hidden">
      <button aria-label="Mở menu" onClick={() => setOpen((v) => !v)} className="rounded px-2 py-1 text-2xl">
        ☰
      </button>
      {open && (
        <div className="absolute inset-x-0 top-14 max-h-[80vh] overflow-y-auto bg-white p-4 text-ink shadow-lg">
          <form action="/tim-kiem" className="mb-3 flex">
            <input name="q" placeholder="Tìm truyện, tác giả…" className="input rounded-r-none" />
            <button className="btn-primary rounded-l-none">Tìm</button>
          </form>
          <div className="mb-3 grid gap-1">
            {lists.map((l) => (
              <Link key={l.href} href={l.href} className="py-1.5 font-medium">{l.label}</Link>
            ))}
            <Link href="/xep-hang" className="py-1.5 font-medium">Bảng xếp hạng</Link>
          </div>
          <p className="mb-1 text-xs font-semibold uppercase text-muted">Thể loại</p>
          <div className="mb-3 grid grid-cols-2 gap-1 text-sm">
            {genres.map((g) => (
              <Link key={g.href} href={g.href} className="py-1">{g.label}</Link>
            ))}
          </div>
          <div className="grid gap-1 border-t border-line pt-3 text-sm">
            {user ? (
              <>
                <Link href="/tai-khoan">👤 {user.name} – Tủ truyện</Link>
                {user.uploader && <Link href="/quan-ly">Quản lý truyện đăng</Link>}
                {user.admin && <Link href="/admin">Trang quản trị</Link>}
              </>
            ) : (
              <div className="flex gap-2">
                <Link href="/dang-nhap" className="btn-ghost flex-1">Đăng nhập</Link>
                <Link href="/dang-ky" className="btn-primary flex-1">Đăng ký</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
