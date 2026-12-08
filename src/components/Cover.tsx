/* eslint-disable @next/next/no-img-element */
const PALETTE = ["#0f6e65", "#7a3e9d", "#b5532a", "#2b5c9e", "#8a6d1d", "#a12f4b", "#3d6b35", "#4a4f8c"];

export default function Cover({ title, src, className = "" }: { title: string; src?: string | null; className?: string }) {
  if (src) {
    return <img src={src} alt={title} loading="lazy" className={`aspect-[2/3] w-full rounded object-cover ${className}`} />;
  }
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const c = PALETTE[h % PALETTE.length];
  return (
    <div
      className={`flex aspect-[2/3] w-full items-center justify-center rounded p-2 text-center font-serif text-sm font-bold leading-snug text-white ${className}`}
      style={{ background: `linear-gradient(160deg, ${c}, #111a)` }}
    >
      {title}
    </div>
  );
}
