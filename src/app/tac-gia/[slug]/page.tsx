import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import ListingPage from "@/components/ListingPage";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params }: Props) {
  const a = await prisma.author.findUnique({ where: { slug: (await params).slug } });
  return { title: a ? `Truyện của tác giả ${a.name}` : "Tác giả" };
}

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const author = await prisma.author.findUnique({ where: { slug } });
  if (!author) notFound();
  return (
    <ListingPage
      title={`Tác giả: ${author.name}`}
      where={{ authorId: author.id }}
      page={Number((await searchParams).page) || 1}
      basePath={`/tac-gia/${slug}`}
    />
  );
}
