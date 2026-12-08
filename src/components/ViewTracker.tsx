"use client";
import { useEffect } from "react";
import { pushHistory } from "@/lib/history-client";

export default function ViewTracker(props: { storyId: number; chapterId: number; chapter: number; slug: string; title: string }) {
  useEffect(() => {
    pushHistory({ slug: props.slug, title: props.title, chapter: props.chapter });
    const key = `viewed-${props.chapterId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    fetch("/api/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storyId: props.storyId, chapterId: props.chapterId, chapter: props.chapter }),
      keepalive: true,
    }).catch(() => {});
  }, [props.storyId, props.chapterId, props.chapter, props.slug, props.title]);
  return null;
}
