import React from "react";
import { MediaItem, tmdbImage } from "@/lib/media";

export function PosterArt({
  item,
  variant = "poster",
  className = "",
  alt,
}: {
  item: Pick<MediaItem, "title" | "posterPath" | "backdropPath">;
  variant?: "poster" | "backdrop" | "still";
  className?: string;
  alt?: string;
}) {
  const path =
    variant === "poster"
      ? item.posterPath
      : item.backdropPath || item.posterPath;
  const src = tmdbImage(path, variant === "poster" ? "w500" : "w1280");

  if (!src) {
    return (
      <div className={`flex items-end bg-[#181818] p-3 ${className}`}>
        <span className="line-clamp-3 text-[13px] font-semibold text-white/80">{item.title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt ?? item.title}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
