import React from "react";
import Link from "next/link";

const FOOTER_LINKS = [
  { label: "Movies", href: "/browse/movie/" },
  { label: "Shows", href: "/browse/tv/" },
  { label: "Anime", href: "/browse/anime/" },
  { label: "TMDB", href: "https://www.themoviedb.org/" },
  { label: "AniList", href: "https://anilist.co/" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="layout-container gutter-x pt-8 pb-[calc(env(safe-area-inset-bottom)+112px)] md:pt-10 md:pb-10">
        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-6 gap-y-3 text-[13px] text-[#b3b3b3]"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              prefetch={false}
              key={link.label}
              href={link.href}
              className="transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="mt-6 max-w-[672px] text-[12px] leading-relaxed text-[#8c8c8c]">
          Mal-VHS is a catalog for movies, series, and anime. Movie and series data comes from TMDB. Anime data comes from AniList. Playback is limited to official YouTube trailers.
        </p>
        <p className="mt-3 max-w-[672px] text-[12px] leading-relaxed text-[#8c8c8c]">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
        <p className="mt-4 text-[12px] tabular-nums text-[#8c8c8c]">© 2027 Mal-VHS</p>
      </div>
    </footer>
  );
}
