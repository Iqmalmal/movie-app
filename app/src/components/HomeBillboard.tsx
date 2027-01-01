"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Play, Info, Star, BookOpen, Trophy, Sparkles, Clapperboard, Flame } from "lucide-react";
import { HERO_SLIDES, getMediaHref } from "@/data/catalog";
import { CinematicArt } from "./ArtworkCard";
import { useAppState } from "@/context/AppStateContext";

function CalloutIcon({ name }: { name: string }) {
  switch (name) {
    case "book":
      return <BookOpen className="h-3.5 w-3.5 text-[#f2a8b8]" />;
    case "trophy":
      return <Trophy className="h-3.5 w-3.5 text-[#e55966]" />;
    case "sparkles":
      return <Sparkles className="h-3.5 w-3.5 text-[#f2b86b]" />;
    case "clapper":
      return <Clapperboard className="h-3.5 w-3.5 text-[#f07b8a]" />;
    default:
      return <Flame className="h-3.5 w-3.5 text-[#ff8a5c]" />;
  }
}

export function HomeBillboard() {
  const [active, setActive] = useState(0);
  const { openPlayer } = useAppState();

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 9000);
    return () => clearInterval(id);
  }, []);

  const slides = [-1, 0, 1].map((offset) => {
    const index = (active + offset + HERO_SLIDES.length) % HERO_SLIDES.length;
    return { slide: HERO_SLIDES[index], offset };
  });
  const activeSlide = HERO_SLIDES[active];

  return (
    <div className="heroRoot relative" data-art="true">
    <section
      aria-label="Featured spotlight"
      aria-roledescription="carousel"
      className="billboard relative h-[685px] w-full overflow-hidden bg-[#0f0f0f] md:h-[765px]"
    >
      <div className="track absolute inset-0">
        {slides.map(({ slide, offset }) => (
          <div
            key={`${slide.id}-${offset}`}
            className={`absolute inset-0 h-full w-full ${offset === 0 ? "slideCurrent" : "slideLayer"}`}
            style={{ transform: `translate3d(${offset * 100}%, 0px, 0px)` }}
            aria-hidden={offset !== 0}
          >
            <CinematicArt
              palette={slide.palette}
              motif={slide.motif}
              variant="hero"
              asImg
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="hidden md:block absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(15,15,15,0.9) 0%, rgba(15,15,15,0.52) 38%, rgba(15,15,15,0.12) 72%, rgba(15,15,15,0.28) 100%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(15,15,15,0.35) 0%, rgba(15,15,15,0.05) 36%, rgba(15,15,15,0.72) 76%, #0f0f0f 100%)",
              }}
            />
            <div
              className="absolute inset-0 z-10 flex h-full flex-col justify-end pb-14 md:justify-end md:pb-[126px] md:pt-14"
              style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
            >
              <div className="mx-auto flex w-full max-w-[420px] flex-col items-center text-center md:mx-0 md:max-w-[560px] md:items-start md:text-left">
                <div
                  className="flex items-end font-extrabold tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)] md:min-h-[140px]"
                  style={{
                    fontSize: "clamp(38px, 6vw, 68px)",
                    lineHeight: 0.96,
                    letterSpacing: slide.logoStyle === "wide" ? "0.06em" : "-0.025em",
                    fontFamily: slide.logoStyle === "serif" ? "Georgia, 'Times New Roman', serif" : "inherit",
                    textTransform: slide.logoStyle === "condensed" ? "uppercase" : "none",
                  }}
                >
                  {slide.title}
                </div>
                {slide.callouts && slide.callouts[0] && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-white/90 md:hidden">
                    <CalloutIcon name={slide.callouts[0].icon} />
                    <span>{slide.callouts[0].text}</span>
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[14px] font-medium text-white/90 md:mt-5 md:justify-start">
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 fill-[#e50914] text-[#e50914]" />
                    {slide.rating.toFixed(1)}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                  <span>{slide.year}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                  <span>{slide.kind === "tv" ? "Show" : "Movie"}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                  <span>{slide.ageRating}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 md:justify-start">
                  {slide.genres.slice(0, 2).map((genre) => (
                    <Link prefetch={false}
                      key={genre}
                      href={`/browse/${slide.kind === "tv" ? "tv" : "movie"}/?genre=${encodeURIComponent(genre)}`}
                      className="inline-flex h-[30px] items-center rounded-full bg-[#6d6d6e99] px-3 text-[13px] font-semibold text-white backdrop-blur-md transition-colors hover:opacity-90"
                    >
                      {genre}
                    </Link>
                  ))}
                </div>
                <p className="mt-3.5 line-clamp-3 max-w-[520px] text-[15px] leading-[1.55] text-white/90 md:text-[16px]">
                  {slide.description}
                </p>
                <div className="mt-5 flex w-full items-center gap-3 md:w-auto">
                  <Link
                    prefetch={false}
                    href={getMediaHref(slide)}
                    className="flex-1 md:flex-none"
                    onClick={(event) => {
                      event.preventDefault();
                      openPlayer(slide, "play");
                    }}
                  >
                    <button
                      type="button"
                      tabIndex={-1}
                      className="mv-btn mv-btn--primary w-full md:w-auto"
                    >
                      <Play className="h-[18px] w-[18px] fill-[#0f0f0f] text-[#0f0f0f]" />
                      Play
                    </button>
                    <span className="sr-only">{slide.title}</span>
                  </Link>
                  <Link
                    prefetch={false}
                    href={getMediaHref(slide)}
                    className="flex-1 md:flex-none"
                  >
                    <button
                      type="button"
                      tabIndex={-1}
                      className="mv-btn mv-btn--secondary w-full md:w-auto"
                    >
                      <Info className="h-[18px] w-[18px]" />
                      More info
                    </button>
                    <span className="sr-only">{slide.title}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
      <div className="seamFade pointer-events-none absolute inset-x-0 bottom-0 h-24" aria-hidden="true" />
      {activeSlide.callouts && activeSlide.callouts.length > 0 && (
        <div
          className="layout-container corner pointer-events-none absolute inset-x-0 bottom-6 z-10 hidden md:block"
          style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
        >
          <div className="cornerLabels">
            <ul className="plates flex h-9 items-center justify-end gap-5 text-[13px] font-medium text-white/85">
              {activeSlide.callouts.map((c) => (
                <li key={c.text} className="label inline-flex items-center gap-1.5">
                  <CalloutIcon name={c.icon} />
                  <span>{c.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
