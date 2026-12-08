"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";

export type FormState = { error?: string; ok?: string } | undefined;

function safeNext(next: unknown) {
  const n = typeof next === "string" ? next : "/";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/";
}

const registerSchema = z.object({
  username: z.string().trim().regex(/^[a-zA-Z0-9_]{3,24}$/, "Tên đăng nhập 3–24 ký tự: chữ, số, dấu _"),
  displayName: z.string().trim().min(2, "Tên hiển thị quá ngắn").max(40),
  email: z.string().trim().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự").max(100),
});

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { username, displayName, email, password } = parsed.data;
  const exists = await prisma.user.findFirst({
    where: { OR: [{ username: { equals: username, mode: "insensitive" } }, { email: { equals: email, mode: "insensitive" } }] },
  });
  if (exists) return { error: "Tên đăng nhập hoặc email đã được dùng" };
  const user = await prisma.user.create({
    data: { username, displayName, email: email.toLowerCase(), passwordHash: await bcrypt.hash(password, 10) },
  });
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const login = String(form.get("login") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const user = await prisma.user.findFirst({
    where: { OR: [{ username: { equals: login, mode: "insensitive" } }, { email: { equals: login.toLowerCase() } }] },
  });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return { error: "Sai tên đăng nhập hoặc mật khẩu" };
  if (user.banned) return { error: "Tài khoản đã bị khóa" };
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
