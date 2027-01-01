"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MediaItem, getMediaHref, tmdbImage } from "@/lib/media";
import { useAppState } from "@/context/AppStateContext";
import { MediaCard } from "./MediaCard";
import { HomeBillboard } from "./HomeBillboard";

const CATEGORY_LABELS = {
  series: "series",
  kdrama: "K-Drama",
  cdrama: "C-Drama",
  jdrama: "J-Drama",
} as const;

export function CatalogHubClient({
  kind,
  focus,
  category = "series",
}: {
  kind: "movie" | "tv";
  focus: "latest" | "popular";
  category?: keyof typeof CATEGORY_LABELS;
}) {
  const { history, authReady } = useAppState();
  const [latest, setLatest] = useState<MediaItem[]>([]);
  const [popular, setPopular] = useState<MediaItem[]>([]);
  const [trending, setTrending] = useState<MediaItem[]>([]);
  const [recommended, setRecommended] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const noun = kind === "movie" ? "movies" : CATEGORY_LABELS[category];
  const title = focus === "latest" ? `Latest ${noun}` : `Popular ${noun}`;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetch(`/api/catalog/?kind=${kind}&category=${category}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load titles");
        setLatest(data.latest || []);
        setPopular(data.popular || []);
        setTrending((data.trending || []).slice(0, 10));
      })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load titles");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [kind, category]);

  useEffect(() => {
    if (!authReady || loading) return;
    const prefix = `${kind}:`;
    const lastKey = history.find((entry) => entry.startsWith(prefix));
    const seedId = lastKey?.split(":")[1] || (focus === "latest" ? latest[0]?.id : popular[0]?.id);
    if (!seedId) {
      setRecommended([]);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/recommendations/?kind=${kind}&id=${seedId}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load recommendations");
        setRecommended(data.results || []);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === "AbortError") return;
        setRecommended([]);
      });
    return () => controller.abort();
  }, [authReady, focus, history, kind, latest, loading, popular]);

  const primary = focus === "latest" ? latest : popular;
  const secondary = focus === "latest" ? popular : latest;
  const secondaryTitle = focus === "latest" ? `Popular ${noun}` : `Latest ${noun}`;
  const metaMode = kind === "tv" ? "episode" : "rating";
  const heroSlides = (kind === "tv" ? trending : trending.length ? trending : focus === "latest" ? latest : popular)
    .filter((item) => item.backdropPath || item.posterPath)
    .slice(0, 6);

  const grid = (items: MediaItem[], keyPrefix: string) => (
    <div className="grid grid-cols-2 gap-x-[10px] gap-y-[24px] md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 [&>*]:min-w-0">
      {items.map((item) => (
        <MediaCard
          key={`${keyPrefix}-${item.mediaKey}`}
          item={item}
          layout="adaptive"
          metaMode={metaMode}
          titleScale="browse"
          className="w-full min-w-0"
        />
      ))}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-[56px] text-[14px] md:pb-[64px] md:text-[15px]">
      <h1 className="sr-only">{title}</h1>
      <HomeBillboard slides={heroSlides} />
      <div
        className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <div className="min-w-0">
          <p className="text-[14px] text-[#8c8c8c]">
            Latest, recommended, and popular {noun}, with this week’s trending list.
          </p>

          {error && (
            <div className="mt-8 rounded-[12px] border border-white/[0.08] bg-[#ffffff0b] py-16 text-center text-[14px] text-[#8c8c8c]">
              {error}
            </div>
          )}

          <section className="mt-8">
            <h2 className="mb-4 text-[18px] font-semibold text-[#f2f2f2] md:text-[22px]">{title}</h2>
            {loading ? <p className="text-[#8c8c8c]">Loading {noun}…</p> : grid(primary, "primary")}
          </section>

          <section className="mt-10">
            <h2 className="mb-4 text-[18px] font-semibold text-[#f2f2f2] md:text-[22px]">
              Recommended {noun}
            </h2>
            {loading ? (
              <p className="text-[#8c8c8c]">Loading recommendations…</p>
            ) : recommended.length === 0 ? (
              <p className="text-[#8c8c8c]">Recommendations are unavailable right now.</p>
            ) : (
              grid(recommended, "recommended")
            )}
          </section>

          <section className="mt-10">
            <h2 className="mb-4 text-[18px] font-semibold text-[#f2f2f2] md:text-[22px]">{secondaryTitle}</h2>
            {loading ? <p className="text-[#8c8c8c]">Loading {noun}…</p> : grid(secondary, "secondary")}
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-[88px] lg:self-start">
          <div className="rounded-[14px] border border-white/[0.08] bg-[#181818] p-4">
            <h2 className="text-[18px] font-semibold text-white">Top 10 trending</h2>
            <p className="mt-1 text-[12px] text-[#8c8c8c]">
              {kind === "tv" ? `Latest trending ${noun}` : `Trending ${noun} this week`}
            </p>
            <div className="mt-4 space-y-3">
              {trending.length === 0 && !loading ? (
                <p className="text-[13px] text-[#8c8c8c]">Trending titles are unavailable right now.</p>
              ) : (
                trending.map((item, index) => {
                  const poster = tmdbImage(item.posterPath, "w342");
                  return (
                    <Link
                      prefetch={false}
                      key={item.mediaKey}
                      href={getMediaHref(item)}
                      className="flex items-center gap-3 rounded-[10px] p-1.5 transition-colors hover:bg-white/[0.06]"
                    >
                      <span className="w-5 shrink-0 text-center text-[16px] font-semibold text-white">{index + 1}</span>
                      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-[6px] bg-[#101010]">
                        {poster ? <img src={poster} alt="" className="h-full w-full object-cover" /> : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-white">{item.title}</p>
                        <p className="mt-0.5 text-[12px] text-[#8c8c8c]">
                          {item.year || "—"} · {kind === "tv" ? "Show" : "Movie"}
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
