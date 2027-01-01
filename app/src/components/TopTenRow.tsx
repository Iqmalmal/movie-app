"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Star } from "lucide-react";
import { MediaItem, getMediaHref } from "@/lib/media";
import { PosterArt } from "./PosterArt";
import { ScrollRow } from "./ScrollRow";
import { useAppState } from "@/context/AppStateContext";

export function TopTenRow({ items }: { items: MediaItem[] }) {
  const { openPlayer } = useAppState();
  const [wide, setWide] = useState(true);
  const featured = items[0];
  const rest = items.slice(1);

  useEffect(() => {
    const sync = () => setWide(window.innerWidth >= 1024);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  if (!featured) return null;

  return (
    <div className="mt-4 md:mt-10">
      <div
        className="mb-3.5 md:mb-4"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <h2 className="w-fit text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]">
          Top 10 on Mal-VHS today
        </h2>
      </div>

      <div
        className="mb-4 lg:hidden"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <article className="relative flex min-h-[234px] gap-3 overflow-hidden rounded-[12px] border border-white/[0.08] bg-[#181818] p-3 md:min-h-[236px]">
          <div className="top10-ribbon top10-ribbon--right">
            <span>TOP</span>
            <span>1</span>
          </div>
          <Link prefetch={false} href={getMediaHref(featured)} className="w-[104px] shrink-0 overflow-hidden rounded-[8px] aspect-[2/3] sm:w-[132px]">
            <PosterArt item={featured} variant="poster" className="h-full w-full" />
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
                <span>{featured.year || "—"}</span>
              </div>
              <p className="mt-1.5 line-clamp-3 text-[12px] leading-[1.45] text-white/80">
                {featured.description}
              </p>
            </div>
            <div className="mt-3">
              <button type="button" onClick={() => openPlayer(featured, "trailer")} className="mv-btn mv-btn--secondary mv-btn--sm">
                <Play className="h-3 w-3 fill-white" />
                See trailer
              </button>
            </div>
          </div>
        </article>
      </div>

      <ScrollRow trackClassName="gap-2" markScrollRow cluster={wide}>
        {wide ? (
          <div className="shrink-0 w-[616px]">
            <article className="group relative h-[300px] w-[616px] overflow-hidden rounded-[10px] border border-white/[0.06] bg-[#181818]">
              <span className="wideArt absolute top-0 left-[75px] block h-[300px] w-[545px] overflow-hidden" aria-hidden="true">
                <PosterArt item={featured} variant="backdrop" className="wideBackdrop h-full w-full object-cover" />
              </span>
              <span
                className="wideWash absolute inset-0 block h-full w-full"
                aria-hidden="true"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(20,14,8,0.94) 0%, rgba(20,14,8,0.72) 46%, rgba(20,14,8,0.08) 100%)",
                }}
              />
              <span className="rankBadge top10-ribbon top10-ribbon--wide" aria-hidden="true" style={{ width: 36, height: 48, top: 0, left: 0 }}>
                <span>TOP</span>
                <span>1</span>
              </span>
              <Link prefetch={false} href={getMediaHref(featured)} className="wideBody absolute inset-y-0 left-0 z-10 flex h-[298px] w-[614px] flex-col justify-end px-5 pb-[72px]">
                <h3 className="text-[28px] font-semibold text-white">{featured.title}</h3>
                <p className="mt-[7px] line-clamp-3 h-[63px] w-[336px] text-[13px] leading-[21px] text-white/75">
                  {featured.description}
                </p>
              </Link>
              <button type="button" onClick={() => openPlayer(featured, "trailer")} className="mv-btn mv-btn--secondary wide-trailer absolute bottom-5 left-5 z-20">
                <Play className="h-4 w-4 fill-white" />
                See trailer
              </button>
            </article>
          </div>
        ) : null}

        {rest.map((item, idx) => (
          <div key={item.mediaKey} className="w-[148px] shrink-0 sm:w-[168px] lg:w-[200px]">
            <Link prefetch={false} href={getMediaHref(item)} className="group block w-full">
              <div className="relative h-[222px] w-full overflow-hidden rounded-[10px] border border-white/[0.06] bg-[#181818] sm:h-[252px] lg:h-[300px]">
                <div className="top10-ribbon">
                  <span>TOP</span>
                  <span>{idx + 2}</span>
                </div>
                <PosterArt item={item} variant="poster" className="h-full w-full transition-transform duration-300 group-hover:scale-[1.045]" />
              </div>
              <div className="mt-2 space-y-0.5 px-0.5">
                <div className="flex items-center gap-1.5 text-[12px] text-[#8c8c8c]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#f2f2f2]">
                    <Star className="h-[11px] w-[11px] fill-[#f2f2f2]" />
                    {item.rating.toFixed(1)}
                  </span>
                  <span>·</span>
                  <span>{item.year || "—"}</span>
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
