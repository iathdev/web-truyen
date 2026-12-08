import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [stories, genres] = await Promise.all([
    prisma.story.findMany({ where: { moderation: "APPROVED" }, select: { slug: true, updatedAt: true } }),
    prisma.genre.findMany({ select: { slug: true } }),
  ]);
  return [
    { url: SITE_URL, changeFrequency: "hourly", priority: 1 },
    ...["truyen-moi", "truyen-hot", "truyen-full"].map((t) => ({ url: `${SITE_URL}/danh-sach/${t}` })),
    ...genres.map((g) => ({ url: `${SITE_URL}/the-loai/${g.slug}` })),
    ...stories.map((s) => ({ url: `${SITE_URL}/${s.slug}`, lastModified: s.updatedAt })),
  ];
}
