import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { chapterPath, formatNumber, timeAgo } from "@/lib/format";
import { CHAPTERS_PER_PAGE, SITE_NAME } from "@/lib/site";
import Cover from "@/components/Cover";
import FollowButton from "@/components/FollowButton";
import RatingStars from "@/components/RatingStars";
import ExpandText from "@/components/ExpandText";
import Pagination from "@/components/Pagination";
import Comments from "@/components/Comments";
import Sidebar from "@/components/Sidebar";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

async function getStory(slug: string) {
  return prisma.story.findUnique({
    where: { slug },
    include: { author: true, genres: true, uploader: { select: { displayName: true } } },
  });
}

export async function generateMetadata({ params }: Props) {
  const s = await getStory((await params).slug);
  if (!s) return {};
  return {
    title: `${s.title} – ${s.author.name}`,
    description: s.description.slice(0, 160),
    openGraph: { title: s.title, description: s.description.slice(0, 160), images: s.cover ? [s.cover] : [] },
  };
}

export default async function StoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) notFound();
  const user = await getCurrentUser();
  const canSeeHidden = user && (hasRole(user, "ADMIN") || user.id === story.uploaderId);
  if (story.moderation !== "APPROVED" && !canSeeHidden) notFound();

  const totalPages = Math.max(1, Math.ceil(story.chapterCount / CHAPTERS_PER_PAGE));
  const page = Math.min(totalPages, Math.max(1, Number((await searchParams).page) || 1));

  const [chapters, newest, follow, rating, history] = await Promise.all([
    prisma.chapter.findMany({
      where: { storyId: story.id },
      orderBy: { number: "asc" },
      skip: (page - 1) * CHAPTERS_PER_PAGE,
      take: CHAPTERS_PER_PAGE,
      select: { number: true, title: true },
    }),
    prisma.chapter.findMany({
      where: { storyId: story.id },
      orderBy: { number: "desc" },
      take: 5,
      select: { number: true, title: true, createdAt: true },
    }),
    user ? prisma.follow.findUnique({ where: { userId_storyId: { userId: user.id, storyId: story.id } } }) : null,
    user ? prisma.rating.findUnique({ where: { userId_storyId: { userId: user.id, storyId: story.id } } }) : null,
    user ? prisma.readingHistory.findUnique({ where: { userId_storyId: { userId: user.id, storyId: story.id } } }) : null,
  ]);
  const first = await prisma.chapter.findFirst({ where: { storyId: story.id }, orderBy: { number: "asc" }, select: { number: true } });
  const half = Math.ceil(chapters.length / 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: story.title,
    author: { "@type": "Person", name: story.author.name },
    genre: story.genres.map((g) => g.name),
    ...(story.ratingCount
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: (story.ratingSum / story.ratingCount).toFixed(1), bestRating: 10, ratingCount: story.ratingCount } }
      : {}),
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_300px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="space-y-6">
        <nav className="text-sm text-muted">
          <Link href="/" className="hover:text-brand-600">{SITE_NAME}</Link> ›{" "}
          {story.genres[0] && (
            <>
              <Link href={`/the-loai/${story.genres[0].slug}`} className="hover:text-brand-600">{story.genres[0].name}</Link> ›{" "}
            </>
          )}
          <span className="text-ink">{story.title}</span>
        </nav>

        {story.moderation !== "APPROVED" && (
          <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Truyện đang ở trạng thái <b>{story.moderation === "PENDING" ? "chờ duyệt" : "bị từ chối"}</b>, chỉ bạn và quản trị viên thấy trang này.
          </p>
        )}

        <section className="box p-4 sm:p-6">
          <div className="grid gap-6 sm:grid-cols-[200px_1fr]">
            <div className="mx-auto w-44 sm:w-full">
              <Cover title={story.title} src={story.cover} className="shadow-md" />
            </div>
            <div>
              <h1 className="text-center text-2xl font-bold sm:text-left">{story.title}</h1>
              <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-1.5 text-sm">
                <dt className="text-muted">Tác giả</dt>
                <dd><Link href={`/tac-gia/${story.author.slug}`} className="text-brand-600 hover:underline">{story.author.name}</Link></dd>
                <dt className="text-muted">Thể loại</dt>
                <dd>
                  {story.genres.map((g, i) => (
                    <span key={g.id}>
                      {i > 0 && ", "}
                      <Link href={`/the-loai/${g.slug}`} className="text-brand-600 hover:underline">{g.name}</Link>
                    </span>
                  ))}
                </dd>
                <dt className="text-muted">Trạng thái</dt>
                <dd className={story.status === "COMPLETED" ? "font-semibold text-brand-600" : "text-amber-700"}>
                  {story.status === "COMPLETED" ? "Hoàn thành" : "Đang ra"}
                </dd>
                <dt className="text-muted">Số chương</dt>
                <dd>{story.chapterCount}</dd>
                <dt className="text-muted">Lượt xem</dt>
                <dd>{formatNumber(story.views)}</dd>
                <dt className="text-muted">Người đăng</dt>
                <dd>{story.uploader.displayName}</dd>
                <dt className="text-muted">Cập nhật</dt>
                <dd>{timeAgo(story.lastChapterAt)}</dd>
              </dl>
              <div className="mt-4">
                <RatingStars storyId={story.id} sum={story.ratingSum} count={story.ratingCount} mine={rating?.score ?? null} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {first && <Link href={chapterPath(slug, first.number)} className="btn-primary">Đọc từ đầu</Link>}
                {newest[0] && <Link href={chapterPath(slug, newest[0].number)} className="btn-ghost">Đọc mới nhất</Link>}
                {history && <Link href={chapterPath(slug, history.chapterNumber)} className="btn-ghost">Đọc tiếp C.{history.chapterNumber}</Link>}
                <FollowButton storyId={story.id} initial={!!follow} />
                {user && (hasRole(user, "ADMIN") || user.id === story.uploaderId) && (
                  <Link href={`/quan-ly/truyen/${story.id}`} className="btn-ghost">✎ Sửa truyện</Link>
                )}
              </div>
            </div>
          </div>
          <div className="mt-6 border-t border-line pt-4">
            <h2 className="mb-2 font-semibold">Giới thiệu</h2>
            <ExpandText text={story.description || "Chưa có giới thiệu."} />
          </div>
        </section>

        {newest.length > 0 && (
          <section className="box p-4">
            <h2 className="section-title mb-2">Chương mới nhất</h2>
            <ul className="text-sm">
              {newest.map((c) => (
                <li key={c.number} className="flex justify-between border-b border-dashed border-line py-1.5 last:border-0">
                  <Link href={chapterPath(slug, c.number)} className="hover:text-brand-600">{c.title}</Link>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(c.createdAt)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="ds-chuong" className="box p-4">
          <h2 className="section-title mb-2">Danh sách chương</h2>
          {chapters.length === 0 ? (
            <p className="py-6 text-center text-muted">Truyện chưa có chương nào.</p>
          ) : (
            <div className="grid gap-x-6 text-sm sm:grid-cols-2">
              {[chapters.slice(0, half), chapters.slice(half)].map((col, i) => (
                <ul key={i}>
                  {col.map((c) => (
                    <li key={c.number} className="border-b border-dashed border-line py-1.5">
                      <Link href={chapterPath(slug, c.number)} className="line-clamp-1 hover:text-brand-600">{c.title}</Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          )}
          <Pagination page={page} totalPages={totalPages} href={(p) => `/${slug}?page=${p}#ds-chuong`} />
        </section>

        <Comments storyId={story.id} path={`/${slug}`} />
      </div>
      <Sidebar />
    </div>
  );
}
