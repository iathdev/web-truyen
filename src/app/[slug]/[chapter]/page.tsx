import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser, hasRole } from "@/lib/auth";
import ReaderShell from "@/components/ReaderShell";
import ChapterNav from "@/components/ChapterNav";
import ViewTracker from "@/components/ViewTracker";
import Comments from "@/components/Comments";

type Props = { params: Promise<{ slug: string; chapter: string }> };

function parseNumber(seg: string) {
  const m = /^chuong-(\d+)$/.exec(seg);
  return m ? Number(m[1]) : null;
}

async function load(slug: string, seg: string) {
  const n = parseNumber(seg);
  if (!n) return null;
  const story = await prisma.story.findUnique({
    where: { slug },
    select: { id: true, title: true, slug: true, moderation: true, uploaderId: true, author: { select: { name: true } } },
  });
  if (!story) return null;
  const chapter = await prisma.chapter.findUnique({ where: { storyId_number: { storyId: story.id, number: n } } });
  if (!chapter) return null;
  return { story, chapter };
}

export async function generateMetadata({ params }: Props) {
  const { slug, chapter } = await params;
  const d = await load(slug, chapter);
  if (!d) return {};
  return {
    title: `${d.chapter.title} – ${d.story.title}`,
    description: d.chapter.content.slice(0, 160),
  };
}

export default async function ChapterPage({ params }: Props) {
  const { slug, chapter: seg } = await params;
  const d = await load(slug, seg);
  if (!d) notFound();
  const { story, chapter } = d;
  if (story.moderation !== "APPROVED") {
    const user = await getCurrentUser();
    if (!user || !(hasRole(user, "ADMIN") || user.id === story.uploaderId)) notFound();
  }

  const [prev, next, list] = await Promise.all([
    prisma.chapter.findFirst({ where: { storyId: story.id, number: { lt: chapter.number } }, orderBy: { number: "desc" }, select: { number: true } }),
    prisma.chapter.findFirst({ where: { storyId: story.id, number: { gt: chapter.number } }, orderBy: { number: "asc" }, select: { number: true } }),
    prisma.chapter.findMany({ where: { storyId: story.id }, orderBy: { number: "asc" }, select: { number: true, title: true } }),
  ]);

  const paragraphs = chapter.content.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const navProps = { slug, current: chapter.number, prev: prev?.number ?? null, next: next?.number ?? null, chapters: list };

  return (
    <ReaderShell>
      <ViewTracker storyId={story.id} chapterId={chapter.id} chapter={chapter.number} slug={slug} title={story.title} />
      <div className="mx-auto px-4 pt-6" style={{ maxWidth: "var(--reader-width)" }}>
        <div className="text-center">
          <Link href={`/${slug}`} className="text-xl font-bold text-brand-600 hover:underline">{story.title}</Link>
          <h1 className="mt-1 text-lg">{chapter.title}</h1>
          <p className="text-xs opacity-60">Tác giả: {story.author.name}</p>
        </div>
        <div className="my-5"><ChapterNav {...navProps} keyboard /></div>
        <hr className="opacity-20" />
        <article
          className="chapter-content my-6 text-justify"
          style={{ fontSize: "var(--reader-size)", lineHeight: "var(--reader-line)", fontFamily: "var(--reader-font)" }}
        >
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </article>
        <hr className="opacity-20" />
        <div className="my-5"><ChapterNav {...navProps} /></div>
        <p className="mb-6 text-center text-xs opacity-60">Mẹo: dùng phím ← → để chuyển chương.</p>
        <Comments storyId={story.id} chapterId={chapter.id} path={`/${slug}/${seg}`} />
      </div>
    </ReaderShell>
  );
}
