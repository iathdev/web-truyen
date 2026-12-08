import Link from "next/link";
import Cover from "./Cover";
import type { StoryListItem } from "@/lib/queries";

export default function StoryGrid({ stories }: { stories: StoryListItem[] }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {stories.map((s) => (
        <Link key={s.id} href={`/${s.slug}`} className="group relative">
          <Cover title={s.title} src={s.cover} className="shadow-sm transition group-hover:opacity-90" />
          <div className="absolute left-1 top-1 flex gap-1">
            {s.hot && <span className="tag bg-red-600 text-white">Hot</span>}
            {s.status === "COMPLETED" && <span className="tag bg-brand-600 text-white">Full</span>}
          </div>
          <p className="mt-1.5 line-clamp-2 text-sm font-medium group-hover:text-brand-600">{s.title}</p>
        </Link>
      ))}
    </div>
  );
}
