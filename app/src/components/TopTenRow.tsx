"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Play, Star } from "lucide-react";
import { getMediaByTitles, getMediaHref } from "@/data/catalog";
import { HOME_TOP_TEN } from "@/data/originalCatalog";
import { CinematicArt } from "./ArtworkCard";
import { ScrollRow } from "./ScrollRow";
import { useAppState } from "@/context/AppStateContext";

export function TopTenRow() {
  const { openPlayer } = useAppState();
  const [wide, setWide] = useState(true);
  const topItems = getMediaByTitles(HOME_TOP_TEN);

  useEffect(() => {
    const sync = () => setWide(window.innerWidth >= 1024);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  const featured = topItems[0];
  const rest = topItems.slice(1);

  if (!featured) return null;

  return (
    <div className="mt-4 md:mt-10">
      <div
        className="mb-3.5 md:mb-4"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <h2 className="w-fit text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]">
          TOP 10 on Movy today
        </h2>
      </div>

      {/* Tablet & Mobile #1 Split Card matching screenshot-768 and screenshot-390 */}
      <div
        className="mb-4 lg:hidden"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <article
          className="relative flex min-h-[234px] gap-3 overflow-hidden rounded-[12px] p-3 border border-white/[0.08] md:min-h-[236px]"
          style={{
            background: `linear-gradient(125deg, ${featured.palette[0]} 0%, #2c1f0e 60%, #1c150c 100%)`,
          }}
        >
          <div className="top10-ribbon top10-ribbon--right">
            <span>TOP</span>
            <span>1</span>
          </div>

          <Link prefetch={false}
            href={getMediaHref(featured)}
            className="w-[104px] shrink-0 overflow-hidden rounded-[8px] aspect-[2/3] sm:w-[132px]"
          >
            <CinematicArt
              palette={featured.palette}
              motif={featured.motif}
              title={featured.title}
              variant="portrait"
              className="h-full w-full"
            />
          </Link>

          <div className="flex min-w-0 flex-1 flex-col justify-between pr-8 py-0.5">
            <div>
              <Link prefetch={false} href={getMediaHref(featured)}>
                <h3 className="text-[15px] font-semibold text-white lg:text-[16px]">{featured.title}</h3>
              </Link>
              <div className="mt-1 flex items-center gap-1.5 text-[12px] text-white/80">
                <Star className="h-3 w-3 fill-white text-white" />
                <span className="font-semibold text-white">{featured.rating.toFixed(1)}</span>
                <span>·</span>
                <span>{featured.year}</span>
                <span>·</span>
                <span>{featured.kind === "tv" ? "Show" : "Movie"}</span>
              </div>
              <p className="mt-1.5 truncate text-[12px] text-[#b3b3b3]">
                {featured.cast.join(", ")}
              </p>
              <p className="mt-1.5 line-clamp-3 text-[12px] leading-[1.45] text-white/80">
                {featured.description}
              </p>
            </div>
            <div className="mt-3">
              <button
                type="button"
                onClick={() => openPlayer(featured, "trailer")}
                className="mv-btn mv-btn--secondary mv-btn--sm"
              >
                <Play className="h-3 w-3 fill-white" />
                See trailer
              </button>
            </div>
          </div>
        </article>
      </div>

      {/* Horizontal track: on lg+, #1 wide card sits inside the track alongside #2-#10 */}
      <ScrollRow trackClassName="gap-2" markScrollRow cluster={wide}>
        {/* Desktop #1 Wide Card (616x300 exact box!) */}
        {wide ? <div className="shrink-0 w-[616px]">
          <article
            className="group relative h-[300px] w-[616px] overflow-hidden rounded-[10px] border border-white/[0.06]"
            style={{ background: "#2c1f0e" }}
          >
            <span className="wideArt absolute top-0 left-[75px] block h-[300px] w-[545px] overflow-hidden" aria-hidden="true">
              <CinematicArt
                palette={featured.palette}
                motif={featured.motif}
                variant="landscape"
                asImg
                className="wideBackdrop h-full w-full object-cover"
              />
            </span>
            <span
              className="wideWash absolute inset-0 block h-full w-full"
              aria-hidden="true"
              style={{
                background:
                  "linear-gradient(90deg, rgba(20,14,8,0.94) 0%, rgba(20,14,8,0.72) 46%, rgba(20,14,8,0.08) 100%)",
              }}
            >
              <span className="block h-full w-full" />
            </span>
            <span
              className="rankBadge top10-ribbon top10-ribbon--wide"
              aria-hidden="true"
              style={{ width: 36, height: 48, top: 0, left: 0 }}
            >
              <span>TOP</span>
              <span>1</span>
            </span>

            <Link prefetch={false}
              href={getMediaHref(featured)}
              className="wideBody absolute inset-y-0 left-0 z-10 flex h-[298px] w-[614px] flex-col justify-end px-5 pb-[72px]"
            >
              <h3 className="sr-only">{featured.title}</h3>
              <img
                alt=""
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(
                  `<svg xmlns="http://www.w3.org/2000/svg" width="225" height="84" viewBox="0 0 225 84"><text x="0" y="58" fill="#ffffff" font-family="Georgia, serif" font-size="28" font-weight="700">${featured.title.replace(/[<>&]/g, "")}</text></svg>`
                )}`}
                className="block h-[84px] w-[225px] object-contain object-left"
              />
              <span className="mt-[14px] block h-4 max-w-[336px] truncate text-[12px] font-medium leading-4 text-white/85">
                {featured.cast.join(", ")}
              </span>
              <p className="mt-[7px] line-clamp-3 h-[63px] w-[336px] text-[13px] leading-[21px] text-white/75">
                {featured.description}
              </p>
            </Link>
            <button
              type="button"
              onClick={() => openPlayer(featured, "trailer")}
              className="mv-btn mv-btn--secondary wide-trailer absolute bottom-5 left-5 z-20"
            >
              <Play className="h-4 w-4 fill-white" />
              See trailer
            </button>
            <div className="trailerPane pointer-events-none absolute inset-0 z-20 translate-x-full overflow-hidden">
              <button
                type="button"
                aria-label="Back"
                className="absolute left-[10px] top-[10px] flex h-9 w-9 items-center justify-center rounded-full bg-[#141414a8] text-white"
              >
                <ChevronLeft className="h-[18px] w-[18px]" />
              </button>
            </div>
          </article>

          <Link prefetch={false} href={getMediaHref(featured)} className="mt-2 block px-0.5">
            <div className="flex items-center gap-1.5 text-[12px] text-[#8c8c8c]">
              <span className="inline-flex items-center gap-1 font-medium text-[#f2f2f2]">
                <Star className="h-[11px] w-[11px] fill-[#f2f2f2]" />
                {featured.rating.toFixed(1)}
              </span>
              <span>·</span>
              <span>{featured.year}</span>
              <span>·</span>
              <span>{featured.kind === "tv" ? "Show" : "Movie"}</span>
            </div>
            <h3 className="truncate text-[15px] font-semibold text-[#f2f2f2] lg:text-[16px]">
              {featured.title}
            </h3>
          </Link>
        </div> : null}

        {/* #2 through #10 Portrait Poster Cards */}
        {rest.map((item, idx) => (
          <div key={item.id} className="w-[148px] shrink-0 sm:w-[168px] lg:w-[200px]">
          <Link prefetch={false}
            href={getMediaHref(item)}
            className="group block w-full"
          >
            <div className="relative h-[222px] w-full overflow-hidden rounded-[10px] border border-white/[0.06] bg-[#181818] sm:h-[252px] lg:h-[300px]">
              <div className="top10-ribbon">
                <span>TOP</span>
                <span>{idx + 2}</span>
              </div>
              <CinematicArt
                palette={item.palette}
                motif={item.motif}
                title={item.title}
                variant="portrait"
                className="h-full w-full transition-transform duration-300 group-hover:scale-[1.045]"
              />
            </div>
            <div className="mt-2 space-y-0.5 px-0.5">
              <div className="flex items-center gap-1.5 text-[12px] text-[#8c8c8c]">
                <span className="inline-flex items-center gap-1 font-medium text-[#f2f2f2]">
                  <Star className="h-[11px] w-[11px] fill-[#f2f2f2]" />
                  {item.rating.toFixed(1)}
                </span>
                <span>·</span>
                <span>{item.year}</span>
                <span>·</span>
                <span>{item.kind === "tv" ? "Show" : "Movie"}</span>
              </div>
              <h3 className="truncate text-[15px] font-semibold text-[#f2f2f2] group-hover:text-white lg:text-[16px]">
                {item.title}
              </h3>
            </div>
          </Link>
          </div>
        ))}
      </ScrollRow>
    </div>
  );
}
