"use client";
import { useActionState, useEffect, useRef } from "react";
import { postComment } from "@/app/actions/reader";

export default function CommentForm({ storyId, chapterId, path }: { storyId: number; chapterId?: number; path: string }) {
  const [state, action, pending] = useActionState(postComment, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state && "ok" in state) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-2">
      <input type="hidden" name="storyId" value={storyId} />
      {chapterId && <input type="hidden" name="chapterId" value={chapterId} />}
      <input type="hidden" name="path" value={path} />
      <textarea name="content" rows={3} className="input" placeholder="Viết bình luận của bạn…" maxLength={2000} required />
      <div className="flex items-center justify-between">
        <p className="text-sm text-red-600">{state && "error" in state ? state.error : ""}</p>
        <button disabled={pending} className="btn-primary">{pending ? "Đang gửi…" : "Gửi bình luận"}</button>
      </div>
    </form>
  );
}
