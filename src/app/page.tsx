import Link from "next/link";
import { prisma } from "@/lib/db";
import { getLatestChapters, listStories, published, storyListSelect } from "@/lib/queries";
import StoryGrid from "@/components/StoryGrid";
import StoryList from "@/components/StoryList";
import Sidebar from "@/components/Sidebar";
import ReadingHistory from "@/components/ReadingHistory";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [hot, latest, full] = await Promise.all([
    prisma.story.findMany({
      where: { ...published, hot: true },
      orderBy: { views: "desc" },
      take: 12,
      select: storyListSelect,
    }),
    listStories({ orderBy: { lastChapterAt: "desc" }, perPage: 15 }),
    listStories({ where: { status: "COMPLETED" }, orderBy: { lastChapterAt: "desc" }, perPage: 12 }),
  ]);
  // Chưa có truyện nào được đặt hot thì lấy truyện xem nhiều nhất
  const hotStories = hot.length
    ? hot
    : await prisma.story.findMany({ where: published, orderBy: { views: "desc" }, take: 12, select: storyListSelect });
  const latestChapters = await getLatestChapters(latest.items.map((s) => s.id));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      <ReadingHistory />

      <section className="box p-4">
        <h2 className="section-title mb-4">
          🔥 Truyện hot
          <Link href="/danh-sach/truyen-hot" className="ml-auto text-xs font-normal normal-case">Xem tất cả ›</Link>
        </h2>
        <StoryGrid stories={hotStories} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <section className="box p-4">
          <h2 className="section-title">
            Truyện mới cập nhật
            <Link href="/danh-sach/truyen-moi" className="ml-auto text-xs font-normal normal-case">Xem tất cả ›</Link>
          </h2>
          <StoryList stories={latest.items} latest={latestChapters} />
        </section>
        <Sidebar />
      </div>

      <section className="box p-4">
        <h2 className="section-title mb-4">
          ✅ Truyện đã hoàn thành
          <Link href="/danh-sach/truyen-full" className="ml-auto text-xs font-normal normal-case">Xem tất cả ›</Link>
        </h2>
        <StoryGrid stories={full.items} />
      </section>
    </div>
  );
}
