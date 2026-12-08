import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} {SITE_NAME}. Nội dung truyện do người dùng đăng tải.</p>
        <div className="flex gap-4">
          <Link href="/danh-sach/truyen-moi">Truyện mới</Link>
          <Link href="/xep-hang">Xếp hạng</Link>
          <Link href="/sitemap.xml">Sitemap</Link>
        </div>
      </div>
    </footer>
  );
}
