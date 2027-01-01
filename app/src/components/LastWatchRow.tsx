"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { MediaItem } from "@/lib/media";
import { useAppState } from "@/context/AppStateContext";
import { MediaCard } from "./MediaCard";
import { ScrollRow } from "./ScrollRow";

export function LastWatchRow({ scope }: { scope: "home" | "anime" }) {
  const { history, authReady, removeFromHistory, clearHistory } = useAppState();
  const [items, setItems] = useState<MediaItem[]>([]);

  const scopedKeys = history.filter((entry) =>
    scope === "anime" ? entry.startsWith("anime:") : entry.startsWith("movie:") || entry.startsWith("tv:")
  );

  useEffect(() => {
    if (!authReady) return;
    if (scopedKeys.length === 0) {
      setItems([]);
      return;
    }

    const controller = new AbortController();
    fetch(`/api/media/?keys=${encodeURIComponent(scopedKeys.join(","))}`, { signal: controller.signal })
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
  }, [authReady, scopedKeys.join(","), scope]);

  if (items.length === 0) return null;

  return (
    <section className="mt-6 md:mt-8">
      <div
        className="mb-3.5 flex items-center justify-between gap-3"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <h2 className="text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]">
          Last watch
        </h2>
        <button
          type="button"
          onClick={() => clearHistory(scopedKeys)}
          className="text-[13px] font-medium text-[#c9fb00] hover:underline"
        >
          Clear all
        </button>
      </div>
      <ScrollRow trackClassName="gap-2.5">
        {items.map((item) => (
          <div key={item.mediaKey} className="relative w-[158px] shrink-0 md:w-[200px]">
            <button
              type="button"
              aria-label={`Remove ${item.title} from last watch`}
              onClick={() => removeFromHistory(item.mediaKey, item.title)}
              className="absolute right-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#0f0f0fcc] text-white hover:bg-[#1f1f1f]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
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
