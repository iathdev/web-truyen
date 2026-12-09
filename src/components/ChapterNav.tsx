"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ChapterNav({
  slug,
  current,
  prev,
  next,
  chapters,
  keyboard = false,
}: {
  slug: string;
  current: number;
  prev: number | null;
  next: number | null;
  chapters: { number: number; title: string }[];
  keyboard?: boolean;
}) {
  const router = useRouter();
  useEffect(() => {
    if (!keyboard) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT") return;
      if (e.key === "ArrowLeft" && prev) router.push(`/${slug}/chuong-${prev}`);
      if (e.key === "ArrowRight" && next) router.push(`/${slug}/chuong-${next}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keyboard, prev, next, slug, router]);

  const btn = "btn-primary shrink-0 px-3 sm:min-w-28";
  return (
    <div className="flex items-center justify-center gap-2">
      {prev ? (
        <Link href={`/${slug}/chuong-${prev}`} className={btn}>‹<span className="hidden sm:inline"> Chương trước</span></Link>
      ) : (
        <span className={`${btn} pointer-events-none opacity-40`}>‹<span className="hidden sm:inline"> Chương trước</span></span>
      )}
      <select
        value={current}
        onChange={(e) => router.push(`/${slug}/chuong-${e.target.value}`)}
        className="input min-w-0 flex-1 text-ink sm:w-auto sm:max-w-56 sm:flex-none"
        aria-label="Chọn chương"
      >
        {chapters.map((c) => (
          <option key={c.number} value={c.number}>
            {c.title}
          </option>
        ))}
      </select>
      {next ? (
        <Link href={`/${slug}/chuong-${next}`} className={btn}><span className="hidden sm:inline">Chương sau </span>›</Link>
      ) : (
        <span className={`${btn} pointer-events-none opacity-40`}><span className="hidden sm:inline">Chương sau </span>›</span>
      )}
    </div>
  );
}
