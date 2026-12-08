"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleFollow } from "@/app/actions/reader";

export default function FollowButton({ storyId, initial }: { storyId: number; initial: boolean }) {
  const [following, setFollowing] = useState(initial);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await toggleFollow(storyId);
          if ("error" in r) router.push(`/dang-nhap?next=${encodeURIComponent(location.pathname)}`);
          else setFollowing(r.following);
        })
      }
      className={following ? "btn-ghost" : "btn-ghost"}
    >
      {following ? "✓ Đang theo dõi" : "♡ Theo dõi"}
    </button>
  );
}
