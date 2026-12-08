import Link from "next/link";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { getGenres } from "@/lib/queries";
import { SITE_NAME } from "@/lib/site";
import { logoutAction } from "@/app/actions/auth";
import MobileMenu from "./MobileMenu";

export default async function Header() {
  const [user, genres] = await Promise.all([getCurrentUser(), getGenres()]);
  const lists = [
    { href: "/danh-sach/truyen-moi", label: "Truyện mới cập nhật" },
    { href: "/danh-sach/truyen-hot", label: "Truyện hot" },
    { href: "/danh-sach/truyen-full", label: "Truyện đã hoàn thành" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-brand-700 text-white shadow">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="shrink-0 text-xl font-bold tracking-tight">
          📖 {SITE_NAME}
        </Link>

        <nav className="hidden items-center text-sm md:flex">
          <div className="group relative">
            <button className="px-3 py-4 hover:bg-brand-600">Danh sách ▾</button>
            <div className="invisible absolute left-0 top-full w-56 rounded-b-md bg-white py-1 text-ink shadow-lg group-hover:visible">
              {lists.map((l) => (
                <Link key={l.href} href={l.href} className="block px-4 py-2 hover:bg-brand-50 hover:text-brand-700">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="group relative">
            <button className="px-3 py-4 hover:bg-brand-600">Thể loại ▾</button>
            <div className="invisible absolute left-0 top-full grid w-[480px] grid-cols-3 rounded-b-md bg-white p-2 text-ink shadow-lg group-hover:visible">
              {genres.map((g) => (
                <Link key={g.id} href={`/the-loai/${g.slug}`} className="rounded px-3 py-1.5 hover:bg-brand-50 hover:text-brand-700">
                  {g.name}
                </Link>
              ))}
            </div>
          </div>
          <Link href="/xep-hang" className="px-3 py-4 hover:bg-brand-600">Xếp hạng</Link>
        </nav>

        <form action="/tim-kiem" className="ml-auto hidden flex-1 justify-end sm:flex">
          <input
            name="q"
            placeholder="Tìm truyện, tác giả…"
            className="w-full max-w-64 rounded-l-md bg-white px-3 py-1.5 text-sm text-ink outline-none"
          />
          <button className="rounded-r-md bg-brand-500 px-3 text-sm hover:bg-brand-600">Tìm</button>
        </form>

        <div className="hidden items-center gap-1 text-sm md:flex">
          {user ? (
            <div className="group relative">
              <button className="rounded px-3 py-1.5 hover:bg-brand-600">👤 {user.displayName} ▾</button>
              <div className="invisible absolute right-0 top-full w-52 rounded-md bg-white py-1 text-ink shadow-lg group-hover:visible">
                <Link href="/tai-khoan" className="block px-4 py-2 hover:bg-brand-50">Tủ truyện của tôi</Link>
                {hasRole(user, "UPLOADER") && (
                  <Link href="/quan-ly" className="block px-4 py-2 hover:bg-brand-50">Quản lý truyện đăng</Link>
                )}
                {hasRole(user, "ADMIN") && (
                  <Link href="/admin" className="block px-4 py-2 hover:bg-brand-50">Trang quản trị</Link>
                )}
                <form action={logoutAction}>
                  <button className="block w-full px-4 py-2 text-left hover:bg-brand-50">Đăng xuất</button>
                </form>
              </div>
            </div>
          ) : (
            <>
              <Link href="/dang-nhap" className="rounded px-3 py-1.5 hover:bg-brand-600">Đăng nhập</Link>
              <Link href="/dang-ky" className="rounded bg-white px-3 py-1.5 font-medium text-brand-700">Đăng ký</Link>
            </>
          )}
        </div>

        <MobileMenu
          lists={lists}
          genres={genres.map((g) => ({ href: `/the-loai/${g.slug}`, label: g.name }))}
          user={user ? { name: user.displayName, uploader: hasRole(user, "UPLOADER"), admin: hasRole(user, "ADMIN") } : null}
        />
      </div>
    </header>
  );
}
