import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { storyId?: number; chapterId?: number; chapter?: number } | null;
  const storyId = Number(body?.storyId);
  const chapterId = Number(body?.chapterId);
  if (!storyId || !chapterId) return NextResponse.json({ ok: false }, { status: 400 });

  const now = new Date();
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  await prisma.$transaction([
    prisma.story.update({ where: { id: storyId }, data: { views: { increment: 1 } } }),
    prisma.chapter.update({ where: { id: chapterId }, data: { views: { increment: 1 } } }),
    prisma.storyDailyView.upsert({
      where: { storyId_day: { storyId, day } },
      create: { storyId, day, count: 1 },
      update: { count: { increment: 1 } },
    }),
  ]);

  const user = await getCurrentUser();
  if (user && body?.chapter) {
    await prisma.readingHistory.upsert({
      where: { userId_storyId: { userId: user.id, storyId } },
      create: { userId: user.id, storyId, chapterNumber: Number(body.chapter) },
      update: { chapterNumber: Number(body.chapter) },
    });
  }
  return NextResponse.json({ ok: true });
}
