import Link from "next/link";

export default function Pagination({
  page,
  totalPages,
  href,
}: {
  page: number;
  totalPages: number;
  href: (p: number) => string;
}) {
  if (totalPages <= 1) return null;
  const pages = new Set<number>([1, totalPages]);
  for (let p = page - 2; p <= page + 2; p++) if (p >= 1 && p <= totalPages) pages.add(p);
  const sorted = [...pages].sort((a, b) => a - b);
  const cls = "min-w-9 rounded border border-line bg-white px-2.5 py-1.5 text-center text-sm hover:border-brand-500";

  return (
    <nav className="mt-4 flex flex-wrap items-center justify-center gap-1">
      {page > 1 && <Link className={cls} href={href(page - 1)}>‹</Link>}
      {sorted.map((p, i) => (
        <span key={p} className="flex gap-1">
          {i > 0 && p - sorted[i - 1] > 1 && <span className="px-1 py-1.5 text-muted">…</span>}
          {p === page ? (
            <span className={`${cls} border-brand-600 bg-brand-600 text-white`}>{p}</span>
          ) : (
            <Link className={cls} href={href(p)}>{p}</Link>
          )}
        </span>
      ))}
      {page < totalPages && <Link className={cls} href={href(page + 1)}>›</Link>}
    </nav>
  );
}
