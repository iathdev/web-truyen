"use client";
import { useActionState } from "react";
import type { ActionState } from "@/app/actions/manage";

type Genre = { id: number; name: string };
type Initial = {
  title: string;
  author: string;
  description: string;
  status: "ONGOING" | "COMPLETED";
  cover: string | null;
  genreIds: number[];
};

export default function StoryForm({
  action,
  genres,
  initial,
  submitLabel,
}: {
  action: (s: ActionState, f: FormData) => Promise<ActionState>;
  genres: Genre[];
  initial?: Initial;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Tên truyện *</label>
          <input name="title" className="input" required defaultValue={initial?.title} />
        </div>
        <div>
          <label className="label">Tác giả *</label>
          <input name="author" className="input" required defaultValue={initial?.author} />
        </div>
      </div>
      <div>
        <label className="label">Thể loại * (chọn nhiều)</label>
        <div className="grid grid-cols-2 gap-1 rounded-md border border-line p-3 text-sm sm:grid-cols-4">
          {genres.map((g) => (
            <label key={g.id} className="flex items-center gap-2">
              <input type="checkbox" name="genres" value={g.id} defaultChecked={initial?.genreIds.includes(g.id)} className="accent-brand-600" />
              {g.name}
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Giới thiệu</label>
        <textarea name="description" rows={6} className="input" defaultValue={initial?.description} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Trạng thái</label>
          <select name="status" className="input" defaultValue={initial?.status ?? "ONGOING"}>
            <option value="ONGOING">Đang ra</option>
            <option value="COMPLETED">Hoàn thành</option>
          </select>
        </div>
        <div>
          <label className="label">Tải ảnh bìa (JPG/PNG/WEBP, ≤2MB)</label>
          <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" className="input" />
        </div>
        <div>
          <label className="label">…hoặc link ảnh bìa</label>
          <input name="coverUrl" className="input" placeholder="https://…" defaultValue={initial?.cover ?? ""} />
        </div>
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-brand-600">{state.ok}</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Đang lưu…" : submitLabel}</button>
    </form>
  );
}
