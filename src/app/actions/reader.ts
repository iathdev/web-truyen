"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function toggleFollow(storyId: number) {
  const user = await getCurrentUser();
  if (!user) return { error: "login" as const };
  const key = { userId_storyId: { userId: user.id, storyId } };
  const existing = await prisma.follow.findUnique({ where: key });
  if (existing) await prisma.follow.delete({ where: key });
  else await prisma.follow.create({ data: { userId: user.id, storyId } });
  return { following: !existing };
}

export async function rateStory(storyId: number, score: number) {
  const user = await getCurrentUser();
  if (!user) return { error: "login" as const };
  const s = Math.max(1, Math.min(10, Math.round(score)));
  await prisma.$transaction(async (tx) => {
    const key = { userId_storyId: { userId: user.id, storyId } };
    const old = await tx.rating.findUnique({ where: key });
    if (old) {
      await tx.rating.update({ where: key, data: { score: s } });
      await tx.story.update({ where: { id: storyId }, data: { ratingSum: { increment: s - old.score } } });
    } else {
      await tx.rating.create({ data: { userId: user.id, storyId, score: s } });
      await tx.story.update({ where: { id: storyId }, data: { ratingSum: { increment: s }, ratingCount: { increment: 1 } } });
    }
  });
  const st = await prisma.story.findUnique({ where: { id: storyId }, select: { ratingSum: true, ratingCount: true } });
  return { score: s, sum: st?.ratingSum ?? 0, count: st?.ratingCount ?? 0 };
}

export async function postComment(_: unknown, form: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "Bạn cần đăng nhập để bình luận" };
  const content = String(form.get("content") ?? "").trim();
  const storyId = Number(form.get("storyId"));
  const chapterId = form.get("chapterId") ? Number(form.get("chapterId")) : null;
  const path = String(form.get("path") ?? "/");
  if (content.length < 2) return { error: "Bình luận quá ngắn" };
  if (content.length > 2000) return { error: "Bình luận tối đa 2000 ký tự" };
  const recent = await prisma.comment.count({
    where: { userId: user.id, createdAt: { gte: new Date(Date.now() - 15000) } },
  });
  if (recent) return { error: "Bạn bình luận nhanh quá, đợi vài giây nhé" };
  await prisma.comment.create({ data: { content, storyId, chapterId, userId: user.id } });
  revalidatePath(path);
  return { ok: true };
}

export async function deleteComment(id: number, path: string) {
  const user = await getCurrentUser();
  if (!user) return;
  const c = await prisma.comment.findUnique({ where: { id } });
  if (!c) return;
  if (c.userId !== user.id && user.role !== "ADMIN") return;
  await prisma.comment.delete({ where: { id } });
  revalidatePath(path);
}
