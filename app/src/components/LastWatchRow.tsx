"use client";

import React, { useEffect, useState } from "react";
import { MediaItem } from "@/lib/media";
import { useAppState } from "@/context/AppStateContext";
import { MediaCard } from "./MediaCard";
import { ScrollRow } from "./ScrollRow";

export function LastWatchRow({ scope }: { scope: "home" | "anime" }) {
  const { history, authReady } = useAppState();
  const [items, setItems] = useState<MediaItem[]>([]);

  useEffect(() => {
    if (!authReady) return;
    const keys = history.filter((entry) =>
      scope === "anime" ? entry.startsWith("anime:") : entry.startsWith("movie:") || entry.startsWith("tv:")
    );
    if (keys.length === 0) {
      setItems([]);
      return;
    }

    const controller = new AbortController();
    fetch(`/api/media/?keys=${encodeURIComponent(keys.join(","))}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load last watch");
        setItems((data.results || []) as MediaItem[]);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === "AbortError") return;
        setItems([]);
      });
    return () => controller.abort();
  }, [authReady, history, scope]);

  if (items.length === 0) return null;

  return (
    <section className="mt-6 md:mt-8">
      <h2
        className="mb-3.5 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        Last watch
      </h2>
      <ScrollRow trackClassName="gap-2.5">
        {items.map((item) => (
          <div key={item.mediaKey} className="w-[158px] shrink-0 md:w-[200px]">
            <MediaCard
              item={item}
              layout={item.kind === "anime" ? "portrait" : "adaptive"}
              metaMode={item.kind === "anime" ? "anime-type" : item.kind === "tv" ? "episode" : "rating"}
              className="w-full"
            />
          </div>
        ))}
      </ScrollRow>
    </section>
  );
}
