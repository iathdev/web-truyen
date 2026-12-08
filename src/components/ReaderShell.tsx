"use client";
import { useEffect, useState } from "react";

type Settings = { theme: string; size: number; font: string; line: number; width: number };
const DEFAULT: Settings = { theme: "light", size: 20, font: "serif", line: 1.8, width: 820 };
const KEY = "reader-settings";

const THEMES = [
  { k: "light", label: "Sáng", c: "#f6f4ef" },
  { k: "sepia", label: "Giấy cũ", c: "#f3e9d2" },
  { k: "green", label: "Xanh nhạt", c: "#dcebd8" },
  { k: "dark", label: "Tối", c: "#1c1d1f" },
];
const FONTS = [
  { k: "serif", label: "Lora (có chân)", css: "var(--font-read), Georgia, serif" },
  { k: "sans", label: "Be Vietnam Pro", css: "var(--font-body), system-ui, sans-serif" },
  { k: "arial", label: "Arial", css: "Arial, sans-serif" },
  { k: "tnr", label: "Times New Roman", css: "'Times New Roman', serif" },
];

export default function ReaderShell({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>(DEFAULT);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...DEFAULT, ...JSON.parse(raw) });
    } catch {}
  }, []);
  const update = (patch: Partial<Settings>) => {
    const n = { ...s, ...patch };
    setS(n);
    try {
      localStorage.setItem(KEY, JSON.stringify(n));
    } catch {}
  };
  const font = FONTS.find((f) => f.k === s.font)?.css ?? FONTS[0].css;

  return (
    <div
      className="reader min-h-screen pb-10"
      data-theme={s.theme}
      style={
        {
          "--reader-size": `${s.size}px`,
          "--reader-line": s.line,
          "--reader-font": font,
          "--reader-width": `${s.width}px`,
        } as React.CSSProperties
      }
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-xl text-white shadow-lg"
        aria-label="Cài đặt đọc truyện"
      >
        ⚙
      </button>
      {open && (
        <div className="fixed bottom-20 right-5 z-30 w-72 space-y-3 rounded-lg border border-line bg-white p-4 text-sm text-ink shadow-xl">
          <div>
            <p className="label">Màu nền</p>
            <div className="flex gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.k}
                  title={t.label}
                  onClick={() => update({ theme: t.k })}
                  className={`h-8 w-8 rounded-full border-2 ${s.theme === t.k ? "border-brand-600" : "border-line"}`}
                  style={{ background: t.c }}
                />
              ))}
            </div>
          </div>
          <div>
            <p className="label">Phông chữ</p>
            <select value={s.font} onChange={(e) => update({ font: e.target.value })} className="input">
              {FONTS.map((f) => (
                <option key={f.k} value={f.k}>{f.label}</option>
              ))}
            </select>
          </div>
          <Range label="Cỡ chữ" value={s.size} min={14} max={34} step={1} unit="px" onChange={(v) => update({ size: v })} />
          <Range label="Giãn dòng" value={s.line} min={1.3} max={2.6} step={0.1} onChange={(v) => update({ line: v })} />
          <Range label="Độ rộng khung" value={s.width} min={560} max={1200} step={20} unit="px" onChange={(v) => update({ width: v })} />
          <button className="btn-ghost w-full" onClick={() => update(DEFAULT)}>Mặc định</button>
        </div>
      )}
      {children}
    </div>
  );
}

function Range(p: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <div>
      <p className="label flex justify-between">
        {p.label} <span className="font-normal text-muted">{Number(p.value.toFixed(1))}{p.unit ?? ""}</span>
      </p>
      <input type="range" className="w-full accent-brand-600" min={p.min} max={p.max} step={p.step} value={p.value} onChange={(e) => p.onChange(Number(e.target.value))} />
    </div>
  );
}
