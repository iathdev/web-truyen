"use client";
import { useActionState } from "react";
import type { ActionState } from "@/app/actions/manage";

export default function ImportForm({ action }: { action: (s: ActionState, f: FormData) => Promise<ActionState> }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-4">
      <div className="rounded-md bg-brand-50 p-3 text-sm">
        Mỗi chương phải bắt đầu bằng một dòng tiêu đề, ví dụ <code>Chương 12: Trở về</code> (chấp nhận cả “Chuong”, “Chapter”, “Hồi”). Nội dung là các dòng bên dưới cho tới chương kế tiếp.
      </div>
      <div>
        <label className="label">Tải file .txt hoặc .docx</label>
        <input name="file" type="file" accept=".txt,.docx" className="input" />
      </div>
      <div>
        <label className="label">…hoặc dán văn bản</label>
        <textarea name="text" rows={14} className="input font-mono text-xs" placeholder={"Chương 1: Mở đầu\nNội dung…\n\nChương 2: …"} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="overwrite" value="1" className="accent-brand-600" /> Ghi đè chương đã có cùng số
      </label>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm font-medium text-brand-600">{state.ok}</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Đang nhập…" : "Nhập chương"}</button>
    </form>
  );
}
