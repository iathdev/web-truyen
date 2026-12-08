"use client";
import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction } from "@/app/actions/auth";

export default function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const [state, action, pending] = useActionState(mode === "login" ? loginAction : registerAction, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="next" value={next} />
      {mode === "login" ? (
        <div>
          <label className="label" htmlFor="login">Tên đăng nhập hoặc email</label>
          <input id="login" name="login" className="input" required autoComplete="username" />
        </div>
      ) : (
        <>
          <div>
            <label className="label" htmlFor="username">Tên đăng nhập</label>
            <input id="username" name="username" className="input" required autoComplete="username" />
          </div>
          <div>
            <label className="label" htmlFor="displayName">Tên hiển thị</label>
            <input id="displayName" name="displayName" className="input" required />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="input" required autoComplete="email" />
          </div>
        </>
      )}
      <div>
        <label className="label" htmlFor="password">Mật khẩu</label>
        <input id="password" name="password" type="password" className="input" required autoComplete={mode === "login" ? "current-password" : "new-password"} />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full">
        {pending ? "Đang xử lý…" : mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
      </button>
      <p className="text-center text-sm text-muted">
        {mode === "login" ? (
          <>Chưa có tài khoản? <Link href={`/dang-ky?next=${encodeURIComponent(next)}`} className="text-brand-600">Đăng ký</Link></>
        ) : (
          <>Đã có tài khoản? <Link href={`/dang-nhap?next=${encodeURIComponent(next)}`} className="text-brand-600">Đăng nhập</Link></>
        )}
      </p>
    </form>
  );
}
