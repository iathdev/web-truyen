"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { rateStory } from "@/app/actions/reader";

export default function RatingStars({
  storyId,
  sum,
  count,
  mine,
}: {
  storyId: number;
  sum: number;
  count: number;
  mine: number | null;
}) {
  const [state, setState] = useState({ sum, count, mine });
  const [hover, setHover] = useState(0);
  const [pending, start] = useTransition();
  const router = useRouter();
  const avg = state.count ? state.sum / state.count : 0;
  const shown = hover || state.mine || Math.round(avg);

  return (
    <div>
      <div className="flex items-center gap-0.5" onMouseLeave={() => setHover(0)}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            disabled={pending}
            aria-label={`${n} sao`}
            onMouseEnter={() => setHover(n)}
            onClick={() =>
              start(async () => {
                const r = await rateStory(storyId, n);
                if ("error" in r) router.push(`/dang-nhap?next=${encodeURIComponent(location.pathname)}`);
                else setState({ sum: r.sum, count: r.count, mine: r.score });
              })
            }
            className={`text-xl leading-none ${n <= shown ? "text-amber-400" : "text-line"}`}
          >
            ★
          </button>
        ))}
      </div>
      <p className="mt-1 text-sm text-muted">
        Đánh giá: <b className="text-ink">{avg ? avg.toFixed(1) : "–"}</b>/10 từ {state.count} lượt
        {state.mine ? ` · bạn chấm ${state.mine}` : ""}
      </p>
    </div>
  );
}
