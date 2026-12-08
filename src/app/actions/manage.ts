"use server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { toSearchKey, toSlug } from "@/lib/slug";
import { splitChapters } from "@/lib/chapter-import";

export type ActionState = { error?: string; ok?: string } | undefined;

async function ownStory(storyId: number) {
  const user = await requireUser("UPLOADER", "/quan-ly");
  const story = await prisma.story.findUnique({ where: { id: storyId } });
  if (!story || (story.uploaderId !== user.id && user.role !== "ADMIN")) throw new Error("Không có quyền với truyện này");
  return { user, story };
}

async function uniqueSlug(title: string, excludeId?: number) {
  const base = toSlug(title) || "truyen";
  let slug = base;
  for (let i = 2; ; i++) {
    const hit = await prisma.story.findUnique({ where: { slug }, select: { id: true } });
    if (!hit || hit.id === excludeId) return slug;
    slug = `${base}-${i}`;
  }
}

async function saveCover(file: File | null): Promise<string | null | { error: string }> {
  if (!file || file.size === 0) return null;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return { error: "Ảnh bìa phải là JPG, PNG hoặc WEBP" };
  if (file.size > 2 * 1024 * 1024) return { error: "Ảnh bìa tối đa 2MB" };
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const dir = path.join(process.cwd(), "uploads", "covers");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/covers/${name}`;
}

const storySchema = z.object({
  title: z.string().trim().min(2, "Tên truyện quá ngắn").max(200),
  author: z.string().trim().min(1, "Nhập tên tác giả").max(100),
  description: z.string().trim().max(10000).default(""),
  status: z.enum(["ONGOING", "COMPLETED"]),
  coverUrl: z.string().trim().max(500).optional(),
});

async function upsertAuthor(name: string) {
  const slug = toSlug(name) || "khuyet-danh";
  return prisma.author.upsert({ where: { slug }, update: {}, create: { name, slug } });
}

function readStoryForm(form: FormData) {
  return {
    parsed: storySchema.safeParse({
      title: form.get("title"),
      author: form.get("author"),
      description: form.get("description") ?? "",
      status: form.get("status"),
      coverUrl: form.get("coverUrl") || undefined,
    }),
    genreIds: form.getAll("genres").map(Number).filter(Boolean),
    cover: form.get("cover") as File | null,
  };
}

export async function createStory(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser("UPLOADER", "/quan-ly");
  const { parsed, genreIds, cover } = readStoryForm(form);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!genreIds.length) return { error: "Chọn ít nhất 1 thể loại" };
  const saved = await saveCover(cover);
  if (saved && typeof saved === "object") return saved;
  const d = parsed.data;
  const author = await upsertAuthor(d.author);
  const story = await prisma.story.create({
    data: {
      title: d.title,
      slug: await uniqueSlug(d.title),
      searchKey: toSearchKey(d.title, author.name),
      description: d.description,
      status: d.status,
      cover: (saved as string | null) ?? (d.coverUrl || null),
      moderation: user.role === "ADMIN" ? "APPROVED" : "PENDING",
      authorId: author.id,
      uploaderId: user.id,
      genres: { connect: genreIds.map((id) => ({ id })) },
    },
  });
  redirect(`/quan-ly/truyen/${story.id}?moi=1`);
}

export async function updateStory(storyId: number, _: ActionState, form: FormData): Promise<ActionState> {
  const { story } = await ownStory(storyId);
  const { parsed, genreIds, cover } = readStoryForm(form);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!genreIds.length) return { error: "Chọn ít nhất 1 thể loại" };
  const saved = await saveCover(cover);
  if (saved && typeof saved === "object") return saved;
  const d = parsed.data;
  const author = await upsertAuthor(d.author);
  const slug = d.title !== story.title ? await uniqueSlug(d.title, story.id) : story.slug;
  await prisma.story.update({
    where: { id: storyId },
    data: {
      title: d.title,
      slug,
      searchKey: toSearchKey(d.title, author.name),
      description: d.description,
      status: d.status,
      cover: (saved as string | null) ?? (d.coverUrl === undefined ? story.cover : d.coverUrl || null),
      authorId: author.id,
      genres: { set: genreIds.map((id) => ({ id })) },
    },
  });
  revalidatePath(`/${slug}`);
  return { ok: "Đã lưu thông tin truyện" };
}

export async function deleteStory(storyId: number) {
  const { user } = await ownStory(storyId);
  await prisma.story.delete({ where: { id: storyId } });
  redirect(user.role === "ADMIN" ? "/admin/truyen" : "/quan-ly");
}

async function refreshCounts(storyId: number, touch: boolean) {
  const count = await prisma.chapter.count({ where: { storyId } });
  await prisma.story.update({
    where: { id: storyId },
    data: { chapterCount: count, ...(touch ? { lastChapterAt: new Date() } : {}) },
  });
}

const chapterSchema = z.object({
  number: z.coerce.number().int().min(1, "Số chương phải ≥ 1").max(100000),
  title: z.string().trim().max(200),
  content: z.string().trim().min(10, "Nội dung chương quá ngắn").max(500000),
});

export async function saveChapter(storyId: number, chapterId: number | null, _: ActionState, form: FormData): Promise<ActionState> {
  const { story } = await ownStory(storyId);
  const parsed = chapterSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { number, content } = parsed.data;
  const title = parsed.data.title ? (/^chương\s+\d+/i.test(parsed.data.title) ? parsed.data.title : `Chương ${number}: ${parsed.data.title}`) : `Chương ${number}`;
  const clash = await prisma.chapter.findUnique({ where: { storyId_number: { storyId, number } } });
  if (clash && clash.id !== chapterId) return { error: `Đã có chương ${number}` };
  if (chapterId) {
    await prisma.chapter.update({ where: { id: chapterId }, data: { number, title, content } });
  } else {
    await prisma.chapter.create({ data: { storyId, number, title, content } });
  }
  await refreshCounts(storyId, !chapterId);
  revalidatePath(`/${story.slug}`);
  if (form.get("andNext") === "1") redirect(`/quan-ly/truyen/${storyId}/chuong/moi`);
  redirect(`/quan-ly/truyen/${storyId}`);
}

export async function deleteChapter(storyId: number, chapterId: number) {
  const { story } = await ownStory(storyId);
  await prisma.chapter.delete({ where: { id: chapterId } });
  await refreshCounts(storyId, false);
  revalidatePath(`/${story.slug}`);
  revalidatePath(`/quan-ly/truyen/${storyId}`);
}

export async function importChapters(storyId: number, _: ActionState, form: FormData): Promise<ActionState> {
  const { story } = await ownStory(storyId);
  let text = String(form.get("text") ?? "");
  const file = form.get("file") as File | null;
  if (file && file.size > 0) {
    if (file.size > 20 * 1024 * 1024) return { error: "File tối đa 20MB" };
    const buf = Buffer.from(await file.arrayBuffer());
    if (file.name.toLowerCase().endsWith(".docx")) {
      const mammoth = await import("mammoth");
      text = (await mammoth.extractRawText({ buffer: buf })).value;
    } else if (file.name.toLowerCase().endsWith(".txt")) {
      text = buf.toString("utf8");
    } else {
      return { error: "Chỉ nhận file .txt hoặc .docx" };
    }
  }
  const chapters = splitChapters(text);
  if (!chapters.length) return { error: "Không tìm thấy chương nào. Mỗi chương cần bắt đầu bằng dòng “Chương 1: Tên chương”." };
  const overwrite = form.get("overwrite") === "1";
  let created = 0;
  let updated = 0;
  let skipped = 0;
  for (const c of chapters) {
    const existing = await prisma.chapter.findUnique({ where: { storyId_number: { storyId, number: c.number } } });
    if (existing) {
      if (overwrite) {
        await prisma.chapter.update({ where: { id: existing.id }, data: { title: c.title, content: c.content } });
        updated++;
      } else skipped++;
    } else {
      await prisma.chapter.create({ data: { storyId, ...c } });
      created++;
    }
  }
  await refreshCounts(storyId, created > 0);
  revalidatePath(`/${story.slug}`);
  revalidatePath(`/quan-ly/truyen/${storyId}`);
  return { ok: `Đã thêm ${created} chương${updated ? `, cập nhật ${updated}` : ""}${skipped ? `, bỏ qua ${skipped} chương trùng số` : ""}.` };
}

export type { CurrentUser };
