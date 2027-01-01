"use client";

import React from "react";
import Link from "next/link";
import { MediaItem, getMediaHref } from "@/data/catalog";
import { CinematicArt } from "./ArtworkCard";

interface MediaCardProps {
  item: MediaItem;
  /**
   * "adaptive": portrait 2:3 on mobile (<768px), landscape 16:9 on tablet/desktop (md+) — matches original home/movies/tv!
   * "portrait": always portrait 2:3 (matches anime, Top 10 #2+, trending rails)
   * "landscape": always landscape 16:9
   */
  layout?: "adaptive" | "portrait" | "landscape" | "rail";
  metaMode?: "rating" | "likes" | "episode" | "anime-type";
  className?: string;
  plainArt?: boolean;
  showImage?: boolean;
  titleScale?: "home" | "browse";
}

export function MediaCard({
  item,
  layout = "adaptive",
  metaMode = "rating",
  className = "",
  plainArt = false,
  showImage = false,
  titleScale = "home",
}: MediaCardProps) {
  const titleClass =
    titleScale === "browse"
      ? "text-[14px] md:text-[16px]"
      : "text-[15px] lg:text-[16px]";
  const href = getMediaHref(item);
  const typeLabel =
    item.kind === "anime"
      ? "Anime"
      : item.kind === "tv"
      ? "Show"
      : "Movie";

  const aspectClass =
    layout === "portrait"
      ? "aspect-[2/3]"
      : layout === "landscape"
      ? "aspect-video"
      : layout === "rail"
      ? "aspect-video md:aspect-[2/3]"
      : "aspect-[2/3] md:aspect-video";

  const renderMeta = () => {
    if (metaMode === "likes") {
      return (
        <span className="flex items-center gap-[4.2px] text-[14px] text-[#8c8c8c]">
          <span className="inline-flex items-center gap-1 text-[#f2f2f2] font-medium">
            <span aria-hidden="true">▲</span>
            {item.likes}
            <span className="sr-only">upvotes</span>
          </span>
          <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
          <span>{item.year}</span>
          <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
          <span>{typeLabel}</span>
        </span>
      );
    }
    if (metaMode === "episode" && item.episodeLabel) {
      return (
        <span className="flex items-center gap-[4.2px] text-[14px] text-[#8c8c8c]">
          <span className="inline-flex items-center gap-1 text-[#f2f2f2] font-medium">
            <span aria-hidden="true">★</span>
            {item.rating.toFixed(1)}
          </span>
          <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
          <span>{item.episodeLabel}</span>
          {item.airDate && (
            <>
              <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
              <span>{item.airDate}</span>
            </>
          )}
        </span>
      );
    }
    if (metaMode === "anime-type") {
      return (
        <span className="flex items-center gap-[4.2px] text-[14px] text-[#8c8c8c]">
          <span>Anime</span>
          <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
          <span>TV</span>
        </span>
      );
    }
    return (
      <span className="flex items-center gap-[4.2px] text-[14px] text-[#8c8c8c]">
        <span className="inline-flex items-center gap-1 text-[#f2f2f2] font-medium">
          <span aria-hidden="true">★</span>
          {item.rating.toFixed(1)}
        </span>
        <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
        <span>{item.year}</span>
        <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
        <span>{typeLabel}</span>
      </span>
    );
  };

  if (plainArt) {
    const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><rect width="400" height="240" fill="${item.palette[0]}"/><circle cx="280" cy="70" r="90" fill="${item.palette[2]}" opacity="0.35"/></svg>`
    )}`;
    const metaText =
      metaMode === "anime-type"
        ? "Anime · TV"
        : metaMode === "episode" && item.episodeLabel
        ? `${item.rating.toFixed(1)} · ${item.episodeLabel}${item.airDate ? ` · ${item.airDate}` : ""}`
        : `${item.rating.toFixed(1)} · ${item.year} · ${typeLabel}`;
    return (
      <Link prefetch={false}
        href={href}
        aria-label={`${item.title} artwork`}
        className={`group block shrink-0 rounded-[10px] focus-visible:outline-2 focus-visible:outline-[#e50914] ${className}`}
      >
        {showImage ? (
          <img
            alt={`${item.title} artwork`}
            src={src}
            className={`block w-full rounded-[10px] border border-white/[0.06] object-cover ${aspectClass}`}
          />
        ) : (
          <span
            aria-hidden="true"
            className={`relative block w-full overflow-hidden rounded-[10px] border border-white/[0.06] bg-[#181818] ${aspectClass}`}
            style={{
              backgroundColor: item.palette[0],
              backgroundImage: `url("${src}")`,
              backgroundSize: "cover",
            }}
          >
            <span className="absolute inset-x-2 bottom-2 line-clamp-2 text-[12px] font-semibold text-white drop-shadow">
              {item.title}
            </span>
          </span>
        )}
        <h3 className={`whitespace-pre-line px-0.5 pb-[10px] pt-[3px] font-semibold leading-[1.3] tracking-[-0.01em] text-[#f2f2f2] ${titleClass}`}>
          <span className="mb-0.5 block truncate text-[14px] font-normal text-[#8c8c8c]">
            {metaText}
            {item.quality === "4K" ? " · 4K" : ""}
          </span>
          <span className="block truncate">{item.title}</span>
        </h3>
      </Link>
    );
  }

  return (
    <Link prefetch={false}
      href={href}
      className={`group block shrink-0 focus-visible:outline-2 focus-visible:outline-[#e50914] rounded-[10px] ${className}`}
    >
      <div
        className={`relative w-full overflow-hidden rounded-[10px] bg-[#181818] border border-white/[0.06] ${aspectClass}`}
      >
        <CinematicArt
          palette={item.palette}
          motif={item.motif}
          title={item.title}
          variant={layout === "portrait" ? "portrait" : "landscape"}
          showTitle
          asBackground={plainArt}
          className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.045]"
        />
        {item.quality === "4K" && (
          <span className="absolute right-2 top-2 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white/90 backdrop-blur-sm border border-white/15">
            4K
          </span>
        )}
      </div>

      <div className="mt-[3px] space-y-0.5 px-0.5 pb-[10px]">
        {renderMeta()}
        <h3 className={`truncate font-semibold leading-[1.3] tracking-[-0.01em] text-[#f2f2f2] group-hover:text-white transition-colors ${titleClass}`}>
          {item.title}
        </h3>
      </div>
    </Link>
  );
}
