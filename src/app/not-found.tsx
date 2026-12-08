import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-6xl font-bold text-brand-600">404</p>
      <p className="mt-2 text-lg">Không tìm thấy trang hoặc truyện bạn cần.</p>
      <Link href="/" className="btn-primary mt-6">Về trang chủ</Link>
    </div>
  );
}
