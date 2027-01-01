"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Home } from "lucide-react";
import { MediaItem, getMediaHref } from "@/lib/media";
import { useAppState } from "@/context/AppStateContext";
import { WatchClientArt } from "@/components/WatchClientArt";
import { WatchEpisodeList } from "@/components/WatchEpisodeList";

export function WatchClient({
  item,
  season,
  episode,
}: {
  item: MediaItem;
  season?: number;
  episode?: number;
}) {
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const detailHref = getMediaHref(item);
  const { addToHistory, authReady } = useAppState();
  const [player, setPlayer] = useState<"embed" | "art">("embed");

  useEffect(() => {
    if (!authReady) return;
    addToHistory(item.mediaKey, item.title);
  }, [addToHistory, authReady, item.mediaKey, item.title]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (typeof event.data !== "string") return;
      try {
        const payload = JSON.parse(event.data) as { event?: string; currentTime?: number };
        if (payload.event === "timeupdate" && typeof payload.currentTime === "number") {
          localStorage.setItem(`watch-progress:${window.location.pathname}`, String(payload.currentTime));
        }
      } catch {
        // Ignore messages that are not player JSON.
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  const subtitle =
    item.kind === "anime" && episode
      ? `Episode ${episode}`
      : item.tmdbType === "tv" && season && episode
        ? `Season ${season} · Episode ${episode}`
        : "Movie";
  const isAnime = item.kind === "anime";
  const isTv = item.tmdbType === "tv";
  const isShow = isAnime || isTv;

  const params = new URLSearchParams({
    autoplay: "true",
    // color: "DC2626", // optional
  });

  if (isShow) {
    params.set("nextEpisode", "true");
    params.set("episodeSelector", "true");
    params.set("autoplayNextEpisode", "true");
  }

  const baseUrl = isAnime
    ? `https://www.vidy.st/anime/${item.id}/${episode ?? 1}`
    : isTv
      ? `https://www.vidy.st/tv/${item.id}/${season ?? 1}/${episode ?? 1}`
      : `https://www.vidy.st/movie/${item.id}`;

  const embedSrc = `${baseUrl}?${params.toString()}`;

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#f2f2f2]">
      <div
        className="flex items-center justify-between pt-4"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <div className="flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#141414a8] p-1 backdrop-blur-md">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => router.back()}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Home"
            onClick={() => router.push("/")}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 cursor-pointer"
          >
            <Home className="h-[18px] w-[18px]" />
          </button>
        </div>
        <Link prefetch={false} href={detailHref} className="text-[13px] font-medium text-[#c9fb00] hover:underline">
          Back to details
        </Link>
      </div>

      <main className="w-full pb-16 pt-8">
        <div className="px-4 md:px-8">
          <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#c9fb00]">{subtitle}</p>
          <h1 className="mt-2 text-[28px] font-bold tracking-[-0.03em] text-white md:text-[40px]">{item.title}</h1>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-[640px] text-[14px] leading-relaxed text-[#8c8c8c]">
              {item.year || "—"}
              {item.rating ? ` · ${item.rating.toFixed(1)}` : ""}
            </p>
            <button
              type="button"
              onClick={() => setPlayer((current) => (current === "embed" ? "art" : "embed"))}
              className="rounded-full border border-white/15 bg-[#181818] px-3 py-1.5 text-[12px] font-medium text-white hover:border-white/30"
            >
              {player === "embed" ? "Switch to ArtPlayer" : "Switch to embed player"}
            </button>
          </div>
        </div>

        <div className="mt-6 flex w-full flex-col overflow-hidden bg-black md:h-[75vh] md:flex-row">
          <div className="h-[75vh] min-w-0 flex-1 bg-black md:h-full">
            {player === "art" ? (
              <WatchClientArt />
            ) : (
              <iframe
                ref={iframeRef}
                title={`${item.title} player`}
                src={embedSrc}
                width="100%"
                frameBorder="0"
                allow="autoplay *; fullscreen *"
                allowFullScreen
                className="block h-full w-full bg-black"
              />
            )}
          </div>
          {isShow ? <WatchEpisodeList item={item} season={season} episode={episode} /> : null}
        </div>
      </main>
    </div>
  );
}
