"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { toSlug } from "@/lib/slug";
import type { Moderation, Role } from "@prisma/client";

async function admin() {
  return requireUser("ADMIN", "/admin");
}

export async function setModeration(storyId: number, m: Moderation) {
  await admin();
  await prisma.story.update({ where: { id: storyId }, data: { moderation: m } });
  revalidatePath("/admin", "layout");
  revalidatePath("/");
}

export async function toggleHot(storyId: number) {
  await admin();
  const s = await prisma.story.findUniqueOrThrow({ where: { id: storyId }, select: { hot: true } });
  await prisma.story.update({ where: { id: storyId }, data: { hot: !s.hot } });
  revalidatePath("/admin", "layout");
  revalidatePath("/");
}

export async function setRole(userId: number, role: Role) {
  const me = await admin();
  if (me.id === userId) return;
  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin/nguoi-dung");
}

export async function toggleBan(userId: number) {
  const me = await admin();
  if (me.id === userId) return;
  const u = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { banned: true } });
  await prisma.user.update({ where: { id: userId }, data: { banned: !u.banned } });
  revalidatePath("/admin/nguoi-dung");
}

export async function saveGenre(form: FormData) {
  await admin();
  const id = Number(form.get("id")) || null;
  const name = String(form.get("name") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  if (!name) return;
  const data = { name, slug: toSlug(name), description };
  if (id) await prisma.genre.update({ where: { id }, data });
  else await prisma.genre.upsert({ where: { slug: data.slug }, update: data, create: data });
  revalidatePath("/", "layout");
}

export async function deleteGenre(id: number) {
  await admin();
  await prisma.genre.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function toggleCommentHidden(id: number) {
  await admin();
  const c = await prisma.comment.findUniqueOrThrow({ where: { id }, select: { hidden: true } });
  await prisma.comment.update({ where: { id }, data: { hidden: !c.hidden } });
  revalidatePath("/admin/binh-luan");
}

export async function removeComment(id: number) {
  await admin();
  await prisma.comment.delete({ where: { id } });
  revalidatePath("/admin/binh-luan");
}
