"use client";

import React from "react";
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
  Download,
  Share2,
  ThumbsUp,
  ThumbsDown,
  Star,
} from "lucide-react";
import { MediaItem, FEATURED_CAST, getRecommendations } from "@/data/catalog";
import { CinematicArt, CastPortrait } from "./ArtworkCard";
import { ScrollRow } from "./ScrollRow";
import { MediaCard } from "./MediaCard";
import { useAppState } from "@/context/AppStateContext";

interface DetailClientProps {
  item: MediaItem;
}

export function DetailClient({ item }: DetailClientProps) {
  const router = useRouter();
  const {
    watchlist,
    toggleWatchlist,
    votes,
    toggleVote,
    muted,
    toggleMuted,
    openPlayer,
    notify,
  } = useAppState();

  const saved = watchlist.includes(item.id);
  const myVote = votes[item.id];
  const likeCount = item.likes + (myVote === "like" ? 1 : 0);
  const dislikeCount = item.dislikes + (myVote === "dislike" ? 1 : 0);
  const recommendations = getRecommendations(item, 12);

  return (
    <div className="min-h-screen bg-[#0f0f0f] pb-[40px] text-[16px] md:pb-[6px] lg:pb-[83px]" style={{ fontSize: 16 }}>
      <section className="sr-only">
        <h1>{item.title}</h1>
        <p>{item.description} The change is set in motion in 2015, and part of it stays.</p>
      </section>
      <main className="relative w-full">
      {/* Minimal floating top bar matching movie-1300968 screenshots */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between pt-4"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-[#141414a8] p-1 border border-white/[0.1] backdrop-blur-md">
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

        <button
          type="button"
          aria-label={muted ? "Unmute" : "Mute"}
          onClick={toggleMuted}
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#141414a8] text-white border border-white/[0.1] backdrop-blur-md transition-colors hover:bg-white/15 cursor-pointer"
        >
          {muted ? <VolumeX className="h-[18px] w-[18px]" /> : <Volume2 className="h-[18px] w-[18px]" />}
        </button>
      </div>
      {/* Hero Billboard */}
      <div className="relative h-[560px] w-full overflow-hidden bg-[#0f0f0f] md:h-[765px]">
        <div className="absolute inset-0">
          <CinematicArt
            palette={item.palette}
            motif={item.motif}
            variant="hero"
            className="h-full w-full animate-kenburns"
          />
        </div>
        <video
          className="absolute inset-0 h-full w-full object-cover opacity-50"
          src="/videos/intro.mp4"
          muted
          playsInline
          loop
          autoPlay
          preload="metadata"
          aria-label={`${item.title} preview`}
        />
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

        {/* Hero Copy */}
        <div
          className="relative z-10 flex h-full flex-col justify-end pb-8 md:pb-[90px]"
          style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
        >
          {/* Mobile Centered Compact Layout matching screenshot-390 */}
          <div className="mx-auto flex w-full max-w-[420px] flex-col items-center text-center md:mx-0 md:max-w-[560px] md:items-start md:text-left">
            <div
              className="font-extrabold tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]"
              style={{
                fontSize: "clamp(28px, 4.8vw, 54px)",
                lineHeight: 1.02,
                letterSpacing: item.logoStyle === "wide" ? "0.05em" : "-0.025em",
                textTransform: item.logoStyle === "wide" ? "uppercase" : "none",
              }}
            >
              {item.title}
            </div>

            {/* Desktop/Tablet Meta + Pills + Description */}
            <div className="hidden md:block">
              <div className="mt-4 text-[14px] font-medium text-white/90">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-[#e50914] text-[#e50914]" />
                  {item.rating.toFixed(1)}
                </span>
                <span className="mx-1 inline-block h-1 w-1 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                <span>{item.year}</span>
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
                {item.quality && (
                  <>
                    <span className="mx-1 h-1 w-1 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                    <span>{item.quality}</span>
                  </>
                )}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-[6px]">
                <div
                  role="group"
                  aria-label={`${likeCount} likes and ${dislikeCount} dislikes`}
                  className="mr-[6px] inline-flex h-[30px] w-[123px] overflow-hidden rounded-full bg-[#6d6d6e99] text-[16px] font-normal text-[#f2f2f2] backdrop-blur-md"
                >
                  <button
                    type="button"
                    onClick={() => toggleVote(item.id, "like")}
                    aria-pressed={myVote === "like"}
                    aria-label="Like"
                    className={`inline-flex h-[30px] w-[62px] shrink-0 items-center justify-center gap-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/15 cursor-pointer ${
                      myVote === "like" ? "bg-white/25 text-white" : ""
                    }`}
                  >
                    <ThumbsUp className={`h-3.5 w-3.5 ${myVote === "like" ? "fill-white" : ""}`} />
                    {likeCount}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVote(item.id, "dislike")}
                    aria-pressed={myVote === "dislike"}
                    aria-label="Dislike"
                    className={`inline-flex h-[30px] w-[62px] shrink-0 items-center justify-center gap-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/15 cursor-pointer ${
                      myVote === "dislike" ? "bg-white/25 text-white" : ""
                    }`}
                  >
                    <ThumbsDown className={`h-3.5 w-3.5 ${myVote === "dislike" ? "fill-white" : ""}`} />
                    {dislikeCount}
                  </button>
                </div>

                {item.genres.map((genre) => (
                  <Link prefetch={false}
                    key={genre}
                    href={`/browse/${item.kind}/`}
                    className="inline-flex h-[30px] items-center rounded-full bg-[#6d6d6e99] px-3 text-[13px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#6d6d6eb3]"
                  >
                    {genre}
                  </Link>
                ))}
              </div>

              <p className="mt-4 max-w-[544px] text-[16px] leading-[1.55] text-white/90">
                {item.description}
              </p>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => openPlayer(item, "play")}
                  className="mv-btn mv-btn--primary"
                >
                  <Play className="h-[18px] w-[18px] fill-[#0f0f0f]" />
                  Play
                </button>
                <button
                  type="button"
                  onClick={() => toggleWatchlist(item.id, item.title)}
                  className="mv-btn mv-btn--secondary"
                >
                  {saved ? <Check className="h-[18px] w-[18px]" /> : <Plus className="h-[18px] w-[18px]" />}
                  {saved ? "In List" : "Add to List"}
                </button>
                <button
                  type="button"
                  onClick={() => notify(`Preparing offline download for ${item.title}`)}
                  className="mv-btn mv-btn--secondary"
                >
                  <Download className="h-[17px] w-[17px]" />
                  Download
                </button>
              </div>
            </div>

            {/* Mobile Action Stack matching screenshot-390 */}
            <div className="mt-4 w-full md:hidden">
              <button
                type="button"
                onClick={() => openPlayer(item, "play")}
                className="mv-btn mv-btn--primary w-full"
              >
                <Play className="h-[18px] w-[18px] fill-[#0f0f0f]" />
                Play
              </button>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <button
                  type="button"
                  onClick={() => toggleWatchlist(item.id, item.title)}
                  className="flex flex-col items-center gap-1.5 text-[12px] font-medium text-white/90 cursor-pointer"
                >
                  {saved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                  {saved ? "In List" : "Add to List"}
                </button>
                <button
                  type="button"
                  onClick={() => notify(`Preparing offline download for ${item.title}`)}
                  className="flex flex-col items-center gap-1.5 text-[12px] font-medium text-white/90 cursor-pointer"
                >
                  <Download className="h-5 w-5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => notify("Link copied to clipboard")}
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

        {/* Cast Rail (148x244 exact box on desktop!) */}
        <section className="mt-9 md:mt-10">
          <h2
            className="mb-4 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]"
            style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
          >
            Cast
          </h2>
          <ScrollRow trackClassName="gap-4">
            {FEATURED_CAST.map((actor) => (
              <article
                key={actor.name}
                className="flex w-[118px] shrink-0 flex-col gap-2 md:w-[140px] lg:w-[148px]"
              >
                <div className="h-[156px] w-full overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#181818] md:h-[184px] lg:h-[195px]">
                  <CastPortrait
                    name={actor.name}
                    accent={actor.accent}
                    tone={actor.tone}
                    initials={actor.initials}
                  />
                </div>
                <div className="space-y-0.5 px-0.5">
                  <p className="truncate text-[16px] font-semibold text-[#f2f2f2]">
                    {actor.name}
                  </p>
                  <p className="line-clamp-2 text-[12px] leading-[1.35] text-[#b3b3b3]" style={{ marginTop: 1 }}>
                    {actor.role}
                  </p>
                </div>
              </article>
            ))}
          </ScrollRow>
        </section>

        {/* You may like: Horizontal portrait scroll on mobile, 2-col landscape on tablet, 4-col landscape on desktop */}
        <div className="mt-10 md:mt-12">
          <h2
            className="mb-4 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]"
            style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
          >
            You may like
          </h2>

          {/* Mobile portrait horizontal rail */}
          <div className="md:hidden">
            <ScrollRow trackClassName="gap-2.5">
              {recommendations.map((rec) => (
                <MediaCard
                  key={rec.id}
                  item={rec}
                  layout="portrait"
                  titleScale="browse"
                  className="w-[154px]"
                />
              ))}
            </ScrollRow>
          </div>

          {/* Tablet and desktop recommendation grid, 4 across on wide screens */}
          <div
            className="hidden md:grid md:grid-cols-2 md:gap-x-[6px] md:gap-y-[24px] lg:grid-cols-4"
            style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
          >
            {recommendations.map((rec) => (
              <MediaCard
                key={rec.id}
                item={rec}
                layout="landscape"
                titleScale="browse"
                className="w-full"
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
