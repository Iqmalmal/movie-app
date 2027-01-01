"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Home,
  Volume2,
  VolumeX,
  Play,
  Plus,
  Check,
  Share2,
  ThumbsUp,
  ThumbsDown,
  Star,
} from "lucide-react";
import { MediaItem, getWatchHref, tmdbImage } from "@/lib/media";
import { PosterArt } from "./PosterArt";
import { ScrollRow } from "./ScrollRow";
import { MediaCard } from "./MediaCard";
import { useAppState } from "@/context/AppStateContext";

export function DetailClient({ item }: { item: MediaItem }) {
  const router = useRouter();
  const {
    watchlist,
    toggleWatchlist,
    votes,
    toggleVote,
    muted,
    toggleMuted,
    notify,
  } = useAppState();

  const saved = watchlist.includes(item.mediaKey);
  const myVote = votes[item.mediaKey];
  const recommendations = item.recommendations || [];
  const [seasonIndex, setSeasonIndex] = useState(0);
  const season = item.seasons?.[seasonIndex];
  const episodes =
    season?.episodes && season.episodes.length > 0
      ? season.episodes
      : Array.from({ length: season?.episodeCount || 0 }, (_, index) => ({
          id: index + 1,
          name: `Episode ${index + 1}`,
          episodeNumber: index + 1,
          seasonNumber: season?.seasonNumber || 1,
          overview: "",
          stillPath: null,
        }));
  const watchHref = getWatchHref(
    item,
    season?.seasonNumber || 1,
    episodes[0]?.episodeNumber || 1
  );

  return (
    <div className="min-h-screen bg-[#0f0f0f] pb-[40px] text-[16px] md:pb-[6px] lg:pb-[83px]" style={{ fontSize: 16 }}>
      <section className="sr-only">
        <h1>{item.title}</h1>
        <p>{item.description}</p>
      </section>
      <main className="relative w-full">
        <div
          className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between pt-4"
          style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
        >
          <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-[#141414a8] p-1 border border-white/[0.1] backdrop-blur-md">
            <button type="button" aria-label="Go back" onClick={() => router.back()} className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 cursor-pointer">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Home" onClick={() => router.push("/")} className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 cursor-pointer">
              <Home className="h-[18px] w-[18px]" />
            </button>
          </div>
          <button
            type="button"
            aria-label={muted ? "Unmute" : "Mute"}
            onClick={toggleMuted}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#141414a8] text-white border border-white/[0.1] backdrop-blur-md transition-colors hover:bg-white/15 cursor-pointer"
          >
            {muted ? <VolumeX className="h-[18px] w-[18px]" /> : <Volume2 className="h-[18px] w-[18px]" />}
          </button>
        </div>

        <div className="relative h-[560px] w-full overflow-hidden bg-[#0f0f0f] md:h-[765px]">
          <PosterArt item={item} variant="backdrop" className="absolute inset-0 h-full w-full object-cover" />
          <div
            className="hidden md:block absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(15,15,15,0.88) 0%, rgba(15,15,15,0.45) 44%, rgba(15,15,15,0.12) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(15,15,15,0.3) 0%, rgba(15,15,15,0.08) 38%, rgba(15,15,15,0.85) 82%, #0f0f0f 100%)",
            }}
          />

          <div className="relative z-10 flex h-full flex-col justify-end pb-8 md:pb-[90px]" style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}>
            <div className="mx-auto flex w-full max-w-[420px] flex-col items-center text-center md:mx-0 md:max-w-[560px] md:items-start md:text-left">
              <div className="font-extrabold tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]" style={{ fontSize: "clamp(28px, 4.8vw, 54px)", lineHeight: 1.02 }}>
                {item.title}
              </div>
              {item.tagline && <p className="mt-2 text-[14px] text-white/70">{item.tagline}</p>}

              <div className="hidden md:block">
                <div className="mt-4 text-[14px] font-medium text-white/90">
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 fill-[#c9fb00] text-[#c9fb00]" />
                    {item.rating.toFixed(1)}
                  </span>
                  <span className="mx-1 inline-block h-1 w-1 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                  <span>{item.year || "—"}</span>
                  {item.runtime && (
                    <>
                      <span className="mx-1 h-1 w-1 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                      <span>{item.runtime}</span>
                    </>
                  )}
                  {item.episodeLabel && (
                    <>
                      <span className="mx-1 h-1 w-1 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                      <span>{item.episodeLabel}</span>
                    </>
                  )}
                  <span className="mx-1 h-1 w-1 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                  <span>{item.ageRating}</span>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-[6px]">
                  <div className="mr-[6px] inline-flex h-[30px] overflow-hidden rounded-full bg-[#6d6d6e99] text-white backdrop-blur-md">
                    <button type="button" onClick={() => toggleVote(item.mediaKey, "like")} aria-pressed={myVote === "like"} aria-label="Like" className={`inline-flex h-[30px] w-[52px] items-center justify-center cursor-pointer ${myVote === "like" ? "bg-white/25" : ""}`}>
                      <ThumbsUp className={`h-3.5 w-3.5 ${myVote === "like" ? "fill-white" : ""}`} />
                    </button>
                    <button type="button" onClick={() => toggleVote(item.mediaKey, "dislike")} aria-pressed={myVote === "dislike"} aria-label="Dislike" className={`inline-flex h-[30px] w-[52px] items-center justify-center cursor-pointer ${myVote === "dislike" ? "bg-white/25" : ""}`}>
                      <ThumbsDown className={`h-3.5 w-3.5 ${myVote === "dislike" ? "fill-white" : ""}`} />
                    </button>
                  </div>
                  {item.genres.map((genre) => (
                    <Link prefetch={false} key={genre} href={`/browse/${item.kind}/?genre=${encodeURIComponent(genre)}`} className="inline-flex h-[30px] items-center rounded-full bg-[#6d6d6e99] px-3 text-[13px] font-semibold text-white backdrop-blur-md">
                      {genre}
                    </Link>
                  ))}
                </div>

                <p className="mt-4 max-w-[544px] text-[16px] leading-[1.55] text-white/90">{item.description}</p>

                <div className="mt-6 flex items-center gap-3">
                  <button type="button" onClick={() => router.push(watchHref)} className="mv-btn mv-btn--primary">
                    <Play className="h-[18px] w-[18px] fill-[#0f0f0f]" />
                    Watch now
                  </button>
                  <button type="button" onClick={() => toggleWatchlist(item.mediaKey, item.title)} className="mv-btn mv-btn--secondary">
                    {saved ? <Check className="h-[18px] w-[18px]" /> : <Plus className="h-[18px] w-[18px]" />}
                    {saved ? "In List" : "Add to List"}
                  </button>
                </div>
              </div>

              <div className="mt-4 w-full md:hidden">
                <button type="button" onClick={() => router.push(watchHref)} className="mv-btn mv-btn--primary w-full">
                  <Play className="h-[18px] w-[18px] fill-[#0f0f0f]" />
                  Watch now
                </button>
                <div className="mt-5 grid grid-cols-2 gap-2 text-center">
                  <button type="button" onClick={() => toggleWatchlist(item.mediaKey, item.title)} className="flex flex-col items-center gap-1.5 text-[12px] font-medium text-white/90 cursor-pointer">
                    {saved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                    {saved ? "In List" : "Add to List"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(window.location.href);
                      notify("Link copied to clipboard");
                    }}
                    className="flex flex-col items-center gap-1.5 text-[12px] font-medium text-white/90 cursor-pointer"
                  >
                    <Share2 className="h-5 w-5" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {item.castMembers && item.castMembers.length > 0 && (
          <section className="mt-9 md:mt-10">
            <h2 className="mb-4 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]" style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}>
              Cast
            </h2>
            <ScrollRow trackClassName="gap-4">
              {item.castMembers.map((actor) => {
                const photo = tmdbImage(actor.profilePath, "w342");
                return (
                  <article key={`${actor.name}-${actor.role}`} className="flex w-[118px] shrink-0 flex-col gap-2 md:w-[140px] lg:w-[148px]">
                    <div className="h-[156px] w-full overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#181818] md:h-[184px] lg:h-[195px]">
                      {photo ? (
                        <img src={photo} alt={actor.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[18px] font-semibold text-white/70">
                          {actor.name.slice(0, 1)}
                        </div>
                      )}
                    </div>
                    <div className="space-y-0.5 px-0.5">
                      <p className="truncate text-[16px] font-semibold text-[#f2f2f2]">{actor.name}</p>
                      <p className="line-clamp-2 text-[12px] leading-[1.35] text-[#b3b3b3]">{actor.role}</p>
                    </div>
                  </article>
                );
              })}
            </ScrollRow>
          </section>
        )}

        {item.seasons && item.seasons.length > 0 && (
          <section className="mt-10" style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <h2 className="text-[18px] font-semibold text-[#f2f2f2] md:text-[22px]">Seasons and episodes</h2>
              <select
                value={seasonIndex}
                onChange={(event) => setSeasonIndex(Number(event.target.value))}
                className="rounded-full border border-white/15 bg-[#181818] px-3 py-1.5 text-[13px] text-white"
              >
                {item.seasons.map((entry, index) => (
                  <option key={entry.id} value={index}>
                    {entry.name} ({entry.episodeCount})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-3">
              {episodes.map((episode) => {
                const still = tmdbImage(episode.stillPath, "w500");
                const hero = tmdbImage(item.backdropPath || item.posterPath, "w780");
                const cover = still || hero;
                const episodeHref = getWatchHref(
                  item,
                  season?.seasonNumber || episode.seasonNumber || 1,
                  episode.episodeNumber || 1
                );
                return (
                  <Link
                    key={episode.id}
                    prefetch={false}
                    href={episodeHref}
                    className="flex gap-3 rounded-[10px] border border-white/[0.06] bg-[#181818] p-3 transition-colors hover:border-white/20 hover:bg-[#202020]"
                  >
                    <div className="h-[72px] w-[128px] shrink-0 overflow-hidden rounded-[8px] bg-[#101010]">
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
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-white">
                        {episode.episodeNumber}. {episode.name}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[13px] text-[#b3b3b3]">{episode.overview || "No episode overview."}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {recommendations.length > 0 && (
          <div className="mt-10 md:mt-12">
            <h2 className="mb-4 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]" style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}>
              You may like
            </h2>
            <div className="md:hidden">
              <ScrollRow trackClassName="gap-2.5">
                {recommendations.map((rec) => (
                  <MediaCard key={rec.mediaKey} item={rec} layout="portrait" titleScale="browse" className="w-[154px]" />
                ))}
              </ScrollRow>
            </div>
            <div className="hidden md:grid md:grid-cols-2 md:gap-x-[6px] md:gap-y-[24px] lg:grid-cols-4" style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}>
              {recommendations.map((rec) => (
                <MediaCard key={rec.mediaKey} item={rec} layout="landscape" titleScale="browse" className="w-full" />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
