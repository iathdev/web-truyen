import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import ListingPage from "@/components/ListingPage";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string; full?: string }> };

export async function generateMetadata({ params }: Props) {
  const g = await prisma.genre.findUnique({ where: { slug: (await params).slug } });
  return { title: g ? `Truyện ${g.name}` : "Thể loại", description: g?.description };
}

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const genre = await prisma.genre.findUnique({ where: { slug } });
  if (!genre) notFound();
  const sp = await searchParams;
  const onlyFull = sp.full === "1";
  return (
    <ListingPage
      title={`Truyện ${genre.name}${onlyFull ? " (đã full)" : ""}`}
      intro={genre.description}
      where={{ genres: { some: { id: genre.id } }, ...(onlyFull ? { status: "COMPLETED" } : {}) }}
      page={Number(sp.page) || 1}
      basePath={`/the-loai/${slug}`}
      extraQuery={onlyFull ? "&full=1" : ""}
    />
  );
}
