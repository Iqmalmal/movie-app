"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Check } from "lucide-react";
import {
  MediaKind,
  CATALOG,
  MOVIE_GENRES,
  TV_GENRES,
  ANIME_GENRES,
  MOVIE_COLLECTIONS,
  TV_COLLECTIONS,
  ANIME_COLLECTIONS,
  YEARS,
  COUNTRIES,
  SORTS,
} from "@/data/catalog";
import { CinematicArt } from "./ArtworkCard";
import { ScrollRow } from "./ScrollRow";
import { MediaCard } from "./MediaCard";

interface BrowseClientProps {
  kind: MediaKind;
}

type OpenMenu = "type" | "year" | "country" | "sort" | null;

export function BrowseClient({ kind }: BrowseClientProps) {
  const router = useRouter();
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [year, setYear] = useState("any year");
  const [country, setCountry] = useState("anywhere");
  const [sort, setSort] = useState("popular");
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const g = params.get("genre");
    if (g) {
      const list =
        kind === "movie" ? MOVIE_GENRES : kind === "tv" ? TV_GENRES : ANIME_GENRES;
      const match = list.find((item) => item.toLowerCase() === g.toLowerCase());
      if (match) setSelectedGenre(match);
    }
  }, [kind]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const genres =
    kind === "movie" ? MOVIE_GENRES : kind === "tv" ? TV_GENRES : ANIME_GENRES;
  const collections =
    kind === "movie"
      ? MOVIE_COLLECTIONS
      : kind === "tv"
      ? TV_COLLECTIONS
      : ANIME_COLLECTIONS;

  const baseItems = useMemo(
    () => CATALOG.filter((item) => item.kind === kind && !item.compactOnly),
    [kind]
  );

  // Strictly unique catalog items (zero side-by-side duplicates in browse grids!)
  const expandedPool = baseItems;

  const compactItems = useMemo(
    () => (kind === "anime" ? CATALOG.filter((item) => item.kind === "anime" && item.compactOnly) : []),
    [kind]
  );

  const filtered = useMemo(() => {
    let list = [...expandedPool];
    if (selectedGenre !== "All") {
      list = list.filter((m) =>
        m.genres.some((g) => g.toLowerCase() === selectedGenre.toLowerCase())
      );
    }
    if (selectedCollection) {
      list = list.filter((m) => m.collections?.includes(selectedCollection));
    }
    if (year !== "any year") {
      if (year === "2020s") list = list.filter((m) => m.year >= 2020);
      else if (year === "2010s") list = list.filter((m) => m.year >= 2010 && m.year <= 2019);
      else if (year === "2000s") list = list.filter((m) => m.year >= 2000 && m.year <= 2009);
      else if (year === "1990s & older") list = list.filter((m) => m.year < 2000);
      else list = list.filter((m) => m.year === Number(year));
    }
    if (country !== "anywhere") {
      list = list.filter((m) => m.country === country);
    }

    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (sort === "newest") list.sort((a, b) => b.year - a.year);
    else if (sort === "liked") list.sort((a, b) => b.likes - a.likes);
    else list.sort((a, b) => b.popularScore - a.popularScore);

    return list;
  }, [expandedPool, selectedGenre, selectedCollection, year, country, sort]);

  const trendingItems = useMemo(() => {
    const picked = baseItems.filter((m) => m.isTrendingLocal || m.isUpcoming);
    const rest = baseItems.filter((m) => !picked.includes(m));
    const limit = kind === "tv" ? 15 : 24;
    return [...picked, ...rest].slice(0, limit);
  }, [baseItems, kind]);

  const typeLabel = kind === "movie" ? "movies" : kind === "tv" ? "series" : "anime";
  const railHeading =
    kind === "movie"
      ? "Trending in Germany"
      : kind === "tv"
      ? "Current & upcoming TV shows"
      : "Current & upcoming anime";
  const defaultCountLabel =
    kind === "movie" ? "20,000" : kind === "tv" ? "20,000" : "11,100";
  const isFiltered =
    selectedGenre !== "All" ||
    selectedCollection !== null ||
    year !== "any year" ||
    country !== "anywhere";

  const activeSortLabel = SORTS.find((s) => s.value === sort)?.label ?? "most popular first";

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-[56px] text-[14px] md:pb-[64px] md:text-[15px]">
      <div className="h-[88px] md:h-[124px]" aria-hidden="true" />
      {/* Natural-language Filter Header matching exact font sizes: 56px / 44px / 30px */}
      <header
        ref={headerRef}
        className="pb-[12px] md:pb-[27px]"
        style={{ marginLeft: "var(--gutter)", marginRight: "var(--gutter)" }}
      >
        <h1 className="sentence max-w-[1120px] text-[30px] font-bold leading-[1.18] tracking-[-0.03em] text-[#8c8c8c] md:text-[44px] lg:text-[56px] lg:leading-[1.12] lg:tracking-[-0.035em]">
          <span className="slot" role="button" tabIndex={0}>All kinds of</span>{" "}

          {/* Type Dropdown */}
          <span className="slot relative" role="button">
            <button
              type="button"
              aria-expanded={openMenu === "type"}
              onClick={() => setOpenMenu(openMenu === "type" ? null : "type")}
              className="filter-trigger"
            >
              <span>{typeLabel}</span>
              <ChevronDown className="h-6 w-6 opacity-75" />
            </button>
            {openMenu === "type" && (
              <div className="animate-slide-down absolute left-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-[12px] border border-[#ffffff10] bg-[#ffffff0b] py-1.5 text-[16px] font-medium tracking-normal shadow-2xl">
                {[
                  { label: "movies", href: "/browse/movie/", value: "movie" },
                  { label: "series", href: "/browse/tv/", value: "tv" },
                  { label: "anime", href: "/browse/anime/", value: "anime" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      router.push(opt.href);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-[#ffffff10] cursor-pointer"
                  >
                    <span className="capitalize">{opt.label}</span>
                    {opt.value === kind && <Check className="h-4 w-4 text-[#e50914]" />}
                  </button>
                ))}
              </div>
            )}
          </span>
          <br className="md:hidden" />

          {", "}
          <span className="slot relative" role="button">
            from{" "}

          {/* Year Dropdown */}
          <span className="relative inline">
            <button
              type="button"
              aria-expanded={openMenu === "year"}
              onClick={() => setOpenMenu(openMenu === "year" ? null : "year")}
              className="filter-trigger"
            >
              <span>{year}</span>
              <ChevronDown className="h-6 w-6 opacity-75" />
            </button>
            {openMenu === "year" && (
              <div className="animate-slide-down absolute left-0 top-full z-40 mt-2 w-48 overflow-hidden rounded-[12px] border border-white/15 bg-[#1b1b1b] py-1.5 text-[15px] font-medium tracking-normal shadow-2xl">
                {YEARS.map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      setYear(y);
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-[#ffffff10] cursor-pointer"
                  >
                    <span>{y}</span>
                    {y === year && <Check className="h-4 w-4 text-[#e50914]" />}
                  </button>
                ))}
              </div>
            )}
          </span>
          </span>

          {kind !== "anime" && (
            <>
            {", "}
            <span className="slot relative" role="button">
              made{" "}
              <span className="relative inline">
                <button
                  type="button"
                  aria-expanded={openMenu === "country"}
                  onClick={() => setOpenMenu(openMenu === "country" ? null : "country")}
                  className="filter-trigger"
                >
                  <span>{country}</span>
                  <ChevronDown className="h-6 w-6 opacity-75" />
                </button>
                {openMenu === "country" && (
                  <div className="animate-slide-down absolute left-0 top-full z-40 mt-2 w-48 overflow-hidden rounded-[12px] border border-white/15 bg-[#1b1b1b] py-1.5 text-[15px] font-medium tracking-normal shadow-2xl">
                    {COUNTRIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setCountry(c);
                          setOpenMenu(null);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-[#ffffff10] cursor-pointer"
                      >
                        <span>{c}</span>
                        {c === country && <Check className="h-4 w-4 text-[#e50914]" />}
                      </button>
                    ))}
                  </div>
                )}
              </span>
            </span>
            </>
          )}

          {kind === "anime" ? null : ", "}
          <span className="slot relative" role="button">
          {kind === "anime" ? ", " : null}

          {/* Sort Dropdown */}
          <span className="relative inline">
            <button
              type="button"
              aria-expanded={openMenu === "sort"}
              onClick={() => setOpenMenu(openMenu === "sort" ? null : "sort")}
              className={kind === "anime" ? "filter-trigger filter-trigger-wrap" : "filter-trigger"}
            >
              <span>{activeSortLabel}</span>
              <ChevronDown className="h-6 w-6 opacity-75" />
            </button>
            {openMenu === "sort" && (
              <div className="animate-slide-down absolute left-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-[12px] border border-white/15 bg-[#1b1b1b] py-1.5 text-[15px] font-medium tracking-normal shadow-2xl">
                {SORTS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => {
                      setSort(s.value);
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-[#ffffff10] cursor-pointer"
                  >
                    <span>{s.label}</span>
                    {s.value === sort && <Check className="h-4 w-4 text-[#e50914]" />}
                  </button>
                ))}
              </div>
            )}
          </span>
          </span>
        </h1>

        <p className="mt-4 text-[14px] leading-snug text-[#8c8c8c] md:mt-5 md:text-[15px]">
          Each underlined part opens a menu to change the search.
        </p>
      </header>

        {/* Genre Chips Row */}
        <div className="flex items-center gap-[6px] overflow-x-auto no-scrollbar pb-1" style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}>
          {genres.map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => {
                  setSelectedGenre(genre);
                  setSelectedCollection(null);
                }}
                className={`h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-white text-[#0f0f0f] font-semibold"
                    : `${genre.length % 2 === 0 ? "bg-[#ffffff14]" : "bg-[#ffffff0b]"} text-[#f2f2f2] border border-[#ffffff0b] hover:bg-[#ffffff10]`
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>

      {/* Collections Rail matching exact 256x160 tinted mood cards */}
      <section className="mt-6 md:mt-[44px]">
        <h2
          className="mb-3.5 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]"
          style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
        >
          Collections
        </h2>
        <ScrollRow trackClassName="gap-2">
          {collections.map((col) => {
            const active = selectedCollection === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() =>
                  setSelectedCollection((prev) => (prev === col.id ? null : col.id))
                }
                className={`group relative h-[132px] w-[212px] shrink-0 overflow-hidden rounded-[10px] text-left transition-all md:h-[160px] md:w-[256px] cursor-pointer ${
                  active ? "ring-2 ring-white" : "border border-white/[0.06]"
                }`}
                style={{ backgroundColor: col.bg }}
              >
                <CinematicArt
                  palette={[col.bg, col.bg, col.accent]}
                  motif={col.motif}
                  variant="collection"
                  className="h-full w-full opacity-65 transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, rgba(0,0,0,0.05) 0%, ${col.bg}cc 70%, ${col.bg}f2 100%)`,
                  }}
                />
                <span className="absolute bottom-3 left-3.5 right-3.5 text-[15px] font-semibold text-white drop-shadow md:text-[17px]">
                  {col.title}
                </span>
              </button>
            );
          })}
        </ScrollRow>
      </section>

      {/* Trending / Current & upcoming portrait rail (154x232 exact card size on desktop!) */}
      <section className="mt-8 md:mt-[55px]">
        <h2
          className="mb-3.5 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]"
          style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
        >
          {railHeading}
        </h2>
        <ScrollRow trackClassName="gap-2.5">
          {trendingItems.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              layout="rail"
              metaMode={kind === "movie" ? "rating" : "episode"}
              titleScale="browse"
              className="w-[240px] md:w-[154px]"
            />
          ))}
        </ScrollRow>
      </section>

      {/* Main Catalog Grid */}
      <section className={kind === "anime" ? "gutter-x mt-8 md:mt-[43px]" : "gutter-x mt-8 md:mt-[63px]"}>
        <div className="mb-4 mt-[11px] flex items-center justify-between md:mb-5">
          <p className="text-[14px] text-[#8c8c8c] md:text-[15px]">
            {isFiltered ? (
              <>
                Showing <strong className="font-semibold text-white">{filtered.length}</strong>{" "}
                matching titles
              </>
            ) : (
              <>
                More than{" "}
                <strong className="font-semibold text-white">{defaultCountLabel}</strong>{" "}
                titles
              </>
            )}
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setSelectedGenre("All");
                setSelectedCollection(null);
                setYear("any year");
                setCountry("anywhere");
              }}
              className="text-[13px] font-medium text-[#e50914] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-[12px] border border-white/[0.08] bg-[#ffffff0b] py-16 text-center text-[14px] text-[#8c8c8c]">
            No titles match those filters yet. Try resetting or choosing another genre.
          </div>
        ) : kind === "anime" ? (
          <div className="grid grid-cols-3 gap-x-[8px] gap-y-[22px] md:grid-cols-4 lg:grid-cols-8 lg:gap-x-[10px]">
            {filtered.map((item, idx) => (
              <MediaCard
                key={`${item.id}-${idx}`}
                item={item}
                layout="portrait"
                metaMode="anime-type"
                plainArt
                showImage
                titleScale="browse"
                className="w-full"
              />
            ))}
            {!isFiltered &&
              compactItems.map((item) => (
                <div key={item.id} className="lg:hidden">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-[10px] border border-white/[0.06]" style={{ backgroundColor: item.palette[0] }}>
                    <span className="absolute inset-x-2 bottom-2 truncate text-[11.5px] font-semibold text-white">{item.title}</span>
                  </div>
                  <div className="mt-[3px] px-0.5 pb-[10px]">
                    <div className="flex items-center gap-[4.2px] text-[14px] text-[#8c8c8c]">
                      <span>Anime</span>
                      <span className="h-[3px] w-[3px] rounded-full bg-[#8c8c8c]" aria-hidden="true" />
                      <span>TV</span>
                    </div>
                    <div className="truncate text-[16px] font-semibold leading-[1.3] text-[#f2f2f2]">{item.title}</div>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-[6px] gap-y-[24px] min-[1400px]:grid-cols-4">
            {filtered.map((item, idx) => (
              <MediaCard
                key={`${item.id}-${idx}`}
                item={item}
                layout="adaptive"
                metaMode="rating"
                plainArt
                titleScale="browse"
                className="w-full"
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
