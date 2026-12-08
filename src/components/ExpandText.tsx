"use client";
import { useState } from "react";

export default function ExpandText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 500;
  return (
    <div>
      <div className={`whitespace-pre-line text-[15px] leading-relaxed ${!open && long ? "line-clamp-6" : ""}`}>{text}</div>
      {long && (
        <button onClick={() => setOpen((v) => !v)} className="mt-1 text-sm text-brand-600 hover:underline">
          {open ? "Thu gọn ▲" : "Xem thêm ▼"}
        </button>
      )}
    </div>
  );
}
