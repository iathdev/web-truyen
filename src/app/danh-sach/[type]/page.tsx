import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import ListingPage from "@/components/ListingPage";

const TYPES: Record<string, { title: string; where?: Prisma.StoryWhereInput; orderBy: Prisma.StoryOrderByWithRelationInput }> = {
  "truyen-moi": { title: "Truyện mới cập nhật", orderBy: { lastChapterAt: "desc" } },
  "truyen-hot": { title: "Truyện hot", where: { hot: true }, orderBy: { views: "desc" } },
  "truyen-full": { title: "Truyện đã hoàn thành", where: { status: "COMPLETED" }, orderBy: { lastChapterAt: "desc" } },
};

type Props = { params: Promise<{ type: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params }: Props) {
  const t = TYPES[(await params).type];
  return { title: t?.title ?? "Danh sách" };
}

export default async function Page({ params, searchParams }: Props) {
  const { type } = await params;
  const t = TYPES[type];
  if (!t) notFound();
  const page = Number((await searchParams).page) || 1;
  return <ListingPage title={t.title} where={t.where} orderBy={t.orderBy} page={page} basePath={`/danh-sach/${type}`} />;
}
