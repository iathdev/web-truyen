"use client";
import { useActionState } from "react";
import type { ActionState } from "@/app/actions/manage";

export default function ChapterForm({
  action,
  initial,
}: {
  action: (s: ActionState, f: FormData) => Promise<ActionState>;
  initial: { number: number; title: string; content: string; isNew: boolean };
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
        <div>
          <label className="label">Số chương *</label>
          <input name="number" type="number" min={1} className="input" required defaultValue={initial.number} />
        </div>
        <div>
          <label className="label">Tên chương</label>
          <input name="title" className="input" defaultValue={initial.title} placeholder="Ví dụ: Gặp gỡ" />
        </div>
      </div>
      <div>
        <label className="label">Nội dung * (mỗi đoạn cách nhau một dòng)</label>
        <textarea name="content" rows={22} className="input font-serif text-base leading-relaxed" required defaultValue={initial.content} />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <div className="flex flex-wrap gap-2">
        <button disabled={pending} className="btn-primary">{pending ? "Đang lưu…" : "Lưu chương"}</button>
        {initial.isNew && (
          <button disabled={pending} name="andNext" value="1" className="btn-ghost">Lưu và viết chương tiếp</button>
        )}
      </div>
    </form>
  );
}
