"use client";

import React from "react";
import Link from "next/link";
import { MediaItem, getMediaHref } from "@/lib/media";
import { PosterArt } from "./PosterArt";

interface MediaCardProps {
  item: MediaItem;
  layout?: "adaptive" | "portrait" | "landscape" | "rail";
  metaMode?: "rating" | "episode" | "anime-type";
  className?: string;
  plainArt?: boolean;
  showImage?: boolean;
  titleScale?: "home" | "browse";
  density?: "default" | "hub";
}

export function MediaCard({
  item,
  layout = "adaptive",
  metaMode = "rating",
  className = "",
  titleScale = "home",
  density = "default",
}: MediaCardProps) {
  const titleClass =
    density === "hub"
      ? "text-[12px] md:text-[13px]"
      : titleScale === "browse"
        ? "text-[14px] md:text-[16px]"
        : "text-[15px] lg:text-[16px]";
  const metaClass = density === "hub" ? "text-[11px] md:text-[12px]" : "text-[14px]";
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

  const artVariant = layout === "portrait" || layout === "rail" ? "poster" : "backdrop";

  return (
    <Link
      prefetch={false}
      href={href}
      className={`group block shrink-0 focus-visible:outline-2 focus-visible:outline-[#c9fb00] rounded-[10px] ${className}`}
    >
      <div
        className={`relative w-full overflow-hidden rounded-[10px] bg-[#181818] border border-white/[0.06] ${aspectClass}`}
      >
        <PosterArt
          item={item}
          variant={artVariant}
          className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.045]"
        />
      </div>

      <div className={`space-y-0.5 px-0.5 ${density === "hub" ? "mt-1 pb-1" : "mt-[3px] pb-[10px]"}`}>
        {metaMode === "episode" && item.episodeLabel ? (
          <span className={`flex items-center gap-[4.2px] text-[#8c8c8c] ${metaClass}`}>
            <span className="inline-flex items-center gap-1 text-[#f2f2f2] font-medium">
              <span aria-hidden="true">★</span>
              {item.rating.toFixed(1)}
            </span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
            <span>{item.episodeLabel}</span>
          </span>
        ) : metaMode === "anime-type" ? (
          <span className={`flex items-center gap-[4.2px] text-[#8c8c8c] ${metaClass}`}>
            <span>Anime</span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
            <span>{item.tmdbType === "tv" ? "TV" : "Movie"}</span>
          </span>
        ) : (
          <span className={`flex items-center gap-[4.2px] text-[#8c8c8c] ${metaClass}`}>
            <span className="inline-flex items-center gap-1 text-[#f2f2f2] font-medium">
              <span aria-hidden="true">★</span>
              {item.rating.toFixed(1)}
            </span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
            <span>{item.year || "—"}</span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
            <span>{typeLabel}</span>
          </span>
        )}
        <h3 className={`truncate font-semibold leading-[1.3] tracking-[-0.01em] text-[#f2f2f2] group-hover:text-white transition-colors ${titleClass}`}>
          {item.title}
        </h3>
      </div>
    </Link>
  );
}
