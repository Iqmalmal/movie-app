"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Info, Star } from "lucide-react";
import { MediaItem, getMediaHref } from "@/lib/media";
import { PosterArt } from "./PosterArt";
import { useAppState } from "@/context/AppStateContext";

export function HomeBillboard({ slides: heroSlides }: { slides: MediaItem[] }) {
  const [active, setActive] = useState(0);
  const { openPlayer } = useAppState();

  useEffect(() => {
    if (heroSlides.length === 0) return;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % heroSlides.length);
    }, 9000);
    return () => clearInterval(id);
  }, [heroSlides.length]);

  if (heroSlides.length === 0) return null;

  const slides = [-1, 0, 1].map((offset) => {
    const index = (active + offset + heroSlides.length) % heroSlides.length;
    return { slide: heroSlides[index], offset };
  });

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
              key={`${slide.mediaKey}-${offset}`}
              className={`absolute inset-0 h-full w-full ${offset === 0 ? "slideCurrent" : "slideLayer"}`}
              style={{ transform: `translate3d(${offset * 100}%, 0px, 0px)` }}
              aria-hidden={offset !== 0}
            >
              {slide.backdropPath ? (
                <PosterArt item={slide} variant="backdrop" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <>
                  <PosterArt
                    item={slide}
                    variant="poster"
                    className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl"
                  />
                  <PosterArt
                    item={slide}
                    variant="poster"
                    className="absolute inset-0 mx-auto h-full w-auto max-w-full object-contain"
                  />
                </>
              )}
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
                      letterSpacing: "-0.025em",
                    }}
                  >
                    {slide.title}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[14px] font-medium text-white/90 md:mt-5 md:justify-start">
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5 fill-[#c9fb00] text-[#c9fb00]" />
                      {slide.rating.toFixed(1)}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                    <span>{slide.year || "—"}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ffffff80]" aria-hidden="true" />
                    <span>{slide.kind === "tv" ? "Show" : slide.kind === "anime" ? "Anime" : "Movie"}</span>
                  </div>
                  <p className="mt-3.5 line-clamp-3 max-w-[520px] text-[15px] leading-[1.55] text-white/90 md:text-[16px]">
                    {slide.description}
                  </p>
                  <div className="mt-5 flex w-full items-center gap-3 md:w-auto">
                    <button
                      type="button"
                      onClick={() => openPlayer(slide, "trailer")}
                      className="mv-btn mv-btn--primary w-full md:w-auto"
                    >
                      <Play className="h-[18px] w-[18px] fill-[#0f0f0f] text-[#0f0f0f]" />
                      Watch trailer
                    </button>
                    <Link prefetch={false} href={getMediaHref(slide)} className="flex-1 md:flex-none">
                      <span className="mv-btn mv-btn--secondary w-full md:w-auto">
                        <Info className="h-[18px] w-[18px]" />
                        More info
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="seamFade pointer-events-none absolute inset-x-0 bottom-0 h-24" aria-hidden="true" />
    </div>
  );
}
