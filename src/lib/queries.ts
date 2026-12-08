import "server-only";
import { prisma } from "./db";
import type { Prisma } from "@prisma/client";

export const storyListSelect = {
  id: true,
  title: true,
  slug: true,
  cover: true,
  status: true,
  hot: true,
  views: true,
  chapterCount: true,
  lastChapterAt: true,
  ratingSum: true,
  ratingCount: true,
  author: { select: { name: true, slug: true } },
  genres: { select: { name: true, slug: true } },
} satisfies Prisma.StorySelect;

export type StoryListItem = Prisma.StoryGetPayload<{ select: typeof storyListSelect }>;

export const published = { moderation: "APPROVED" } as const;

export async function listStories(opts: {
  where?: Prisma.StoryWhereInput;
  orderBy?: Prisma.StoryOrderByWithRelationInput | Prisma.StoryOrderByWithRelationInput[];
  page?: number;
  perPage?: number;
}) {
  const perPage = opts.perPage ?? 24;
  const page = Math.max(1, opts.page ?? 1);
  const where = { ...published, ...opts.where };
  const [items, total] = await Promise.all([
    prisma.story.findMany({
      where,
      orderBy: opts.orderBy ?? { lastChapterAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: storyListSelect,
    }),
    prisma.story.count({ where }),
  ]);
  return { items, total, page, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getGenres() {
  return prisma.genre.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } });
}

export type RankPeriod = "ngay" | "tuan" | "thang" | "tat-ca";

export async function getRanking(period: RankPeriod, take = 20) {
  if (period === "tat-ca") {
    const items = await prisma.story.findMany({
      where: published,
      orderBy: { views: "desc" },
      take,
      select: storyListSelect,
    });
    return items.map((s) => ({ story: s, periodViews: s.views }));
  }
  const days = period === "ngay" ? 1 : period === "tuan" ? 7 : 30;
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (days - 1)));
  const grouped = await prisma.storyDailyView.groupBy({
    by: ["storyId"],
    where: { day: { gte: from }, story: published },
    _sum: { count: true },
    orderBy: { _sum: { count: "desc" } },
    take,
  });
  const stories = await prisma.story.findMany({
    where: { id: { in: grouped.map((g) => g.storyId) } },
    select: storyListSelect,
  });
  const byId = new Map(stories.map((s) => [s.id, s]));
  return grouped
    .filter((g) => byId.has(g.storyId))
    .map((g) => ({ story: byId.get(g.storyId)!, periodViews: g._sum.count ?? 0 }));
}

export async function getLatestChapters(storyIds: number[]) {
  if (!storyIds.length) return new Map<number, { number: number; title: string }>();
  const rows = await prisma.$queryRaw<{ storyId: number; number: number; title: string }[]>`
    SELECT DISTINCT ON ("storyId") "storyId", "number", "title"
    FROM "Chapter" WHERE "storyId" = ANY(${storyIds}::int[])
    ORDER BY "storyId", "number" DESC`;
  return new Map(rows.map((r) => [r.storyId, { number: r.number, title: r.title }]));
}
