import type { Prisma } from "@prisma/client";
import { getLatestChapters, listStories } from "@/lib/queries";
import { STORIES_PER_PAGE } from "@/lib/site";
import StoryList from "./StoryList";
import Pagination from "./Pagination";
import Sidebar from "./Sidebar";

export default async function ListingPage({
  title,
  intro,
  where,
  orderBy,
  page,
  basePath,
  extraQuery = "",
}: {
  title: string;
  intro?: string;
  where?: Prisma.StoryWhereInput;
  orderBy?: Prisma.StoryOrderByWithRelationInput;
  page: number;
  basePath: string;
  extraQuery?: string;
}) {
  const res = await listStories({ where, orderBy, page, perPage: STORIES_PER_PAGE });
  const latest = await getLatestChapters(res.items.map((s) => s.id));
  const sep = basePath.includes("?") ? "&" : "?";
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_300px]">
      <section className="box p-4">
        <h1 className="section-title">{title}</h1>
        {intro && <p className="mt-2 text-sm text-muted">{intro}</p>}
        <p className="mt-2 text-xs text-muted">{res.total} truyện</p>
        <StoryList stories={res.items} latest={latest} />
        <Pagination
          page={res.page}
          totalPages={res.totalPages}
          href={(p) => `${basePath}${sep}page=${p}${extraQuery}`}
        />
      </section>
      <Sidebar />
    </div>
  );
}
