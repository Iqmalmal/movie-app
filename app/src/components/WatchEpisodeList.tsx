"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { EpisodeItem, MediaItem, SeasonItem, getWatchHref, tmdbImage } from "@/lib/media";

function episodesForSeason(season: SeasonItem | undefined): EpisodeItem[] {
  if (!season) return [];
  if (season.episodes && season.episodes.length > 0) return season.episodes;
  return Array.from({ length: season.episodeCount || 0 }, (_, index) => ({
    id: index + 1,
    name: `Episode ${index + 1}`,
    episodeNumber: index + 1,
    seasonNumber: season.seasonNumber || 1,
    overview: "",
    stillPath: null,
  }));
}

export function WatchEpisodeList({
  item,
  season,
  episode,
}: {
  item: MediaItem;
  season?: number;
  episode?: number;
}) {
  const seasons = item.seasons || [];
  const initialIndex = Math.max(
    0,
    seasons.findIndex((entry) => entry.seasonNumber === (season || 1))
  );
  const [seasonIndex, setSeasonIndex] = useState(initialIndex === -1 ? 0 : initialIndex);
  const activeRef = useRef<HTMLAnchorElement>(null);
  const currentSeason = seasons[seasonIndex];
  const episodes = useMemo(() => episodesForSeason(currentSeason), [currentSeason]);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [episode, season, seasonIndex]);

  if (seasons.length === 0 || episodes.length === 0) return null;

  return (
    <aside className="flex h-[42vh] w-full shrink-0 flex-col border-t border-white/[0.08] bg-[#101010] md:h-full md:w-[300px] md:border-l md:border-t-0">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-3 py-3">
        <h2 className="text-[14px] font-semibold text-white">Episodes</h2>
        {seasons.length > 1 ? (
          <select
            value={seasonIndex}
            onChange={(event) => setSeasonIndex(Number(event.target.value))}
            className="max-w-[160px] rounded-full border border-white/15 bg-[#181818] px-2 py-1 text-[12px] text-white"
            aria-label="Season"
          >
            {seasons.map((entry, index) => (
              <option key={entry.id} value={index}>
                {entry.name}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-[12px] text-[#8c8c8c]">{episodes.length}</span>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {episodes.map((entry) => {
          const href = getWatchHref(item, currentSeason?.seasonNumber || entry.seasonNumber || 1, entry.episodeNumber);
          const active =
            entry.episodeNumber === (episode || 1) &&
            (item.kind === "anime" || (currentSeason?.seasonNumber || 1) === (season || 1));
          const still = tmdbImage(entry.stillPath, "w342");
          const hero = tmdbImage(item.backdropPath || item.posterPath, "w780");
          const cover = still || hero;
          return (
            <Link
              key={`${entry.seasonNumber}-${entry.episodeNumber}-${entry.id}`}
              ref={active ? activeRef : undefined}
              prefetch={false}
              href={href}
              className={`flex gap-2.5 border-b border-white/[0.04] px-3 py-2.5 transition-colors hover:bg-white/[0.06] ${
                active ? "bg-white/[0.08]" : ""
              }`}
            >
              <div className="relative h-[52px] w-[92px] shrink-0 overflow-hidden rounded-[6px] bg-[#181818]">
                {cover ? (
                  <img
                    src={cover}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      if (hero && event.currentTarget.src !== hero) event.currentTarget.src = hero;
                    }}
                  />
                ) : null}
                <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1 text-[10px] font-semibold text-white">
                  {entry.episodeNumber}
                </span>
              </div>
              <div className="min-w-0">
                <p className={`line-clamp-2 text-[13px] font-medium ${active ? "text-[#c9fb00]" : "text-white"}`}>
                  {entry.episodeNumber}. {entry.name}
                </p>
                {entry.overview ? (
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#8c8c8c]">{entry.overview}</p>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
