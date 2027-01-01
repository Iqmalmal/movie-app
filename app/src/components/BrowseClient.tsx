"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Check } from "lucide-react";
import {
  ANIME_GENRES,
  COUNTRIES,
  MediaItem,
  MediaKind,
  MOVIE_GENRES,
  SORTS,
  TV_COUNTRIES,
  TV_GENRES,
  YEARS,
} from "@/lib/media";
import { ScrollRow } from "./ScrollRow";
import { MediaCard } from "./MediaCard";
import { Pagination, useGridPagination } from "./Pagination";

interface BrowseClientProps {
  kind: MediaKind;
}

type OpenMenu = "type" | "year" | "country" | "sort" | null;

function RowHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div
      className="mb-3.5 flex items-center justify-between gap-3"
      style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
    >
      {href ? (
        <Link prefetch={false} href={href} className="min-w-0 hover:underline">
          <h2 className="text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]">
            {title}
          </h2>
        </Link>
      ) : (
        <h2 className="text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]">
          {title}
        </h2>
      )}
      {href ? (
        <Link
          prefetch={false}
          href={href}
          className="inline-flex shrink-0 items-center gap-0.5 text-[13px] font-medium text-[#c9fb00] hover:underline"
        >
          See all
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

function seeAllHref(kind: MediaKind, title: string) {
  if (kind !== "movie" && kind !== "tv") return undefined;
  const dramaSlug = title.includes("K-Drama")
    ? "kdrama"
    : title.includes("C-Drama")
      ? "cdrama"
      : title.includes("J-Drama")
        ? "jdrama"
        : null;
  if (dramaSlug && title.startsWith("Latest")) return `/browse/tv/${dramaSlug}/latest/`;
  if (dramaSlug && title.startsWith("Popular")) return `/browse/tv/${dramaSlug}/popular/`;
  if (title.startsWith("Latest")) return `/browse/${kind}/latest/`;
  if (title.startsWith("Popular")) return `/browse/${kind}/popular/`;
  return undefined;
}

export function BrowseClient({ kind }: BrowseClientProps) {
  const router = useRouter();
  const pathname = usePathname() || "/browse/movie/";
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [year, setYear] = useState("any year");
  const [country, setCountry] = useState("anywhere");
  const [sort, setSort] = useState("popular");
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [tvRows, setTvRows] = useState<Record<string, MediaItem[]> | null>(null);
  const [filteredLatest, setFilteredLatest] = useState<MediaItem[]>([]);
  const [filteredPopular, setFilteredPopular] = useState<MediaItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const headerRef = useRef<HTMLDivElement>(null);
  const { gridRef, page, pageSize, setPage, resetPage } = useGridPagination();
  const previousFilters = useRef<string | null>(null);
  const [urlFiltersReady, setUrlFiltersReady] = useState(false);

  const genres = kind === "movie" ? MOVIE_GENRES : kind === "tv" ? TV_GENRES : ANIME_GENRES;
  const countries = kind === "tv" ? TV_COUNTRIES : COUNTRIES;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const g = params.get("genre");
    if (g) {
      const match = genres.find((item) => item.toLowerCase() === g.toLowerCase());
      if (match) setSelectedGenre(match);
    }
    const nextYear = params.get("year");
    if (nextYear && YEARS.includes(nextYear)) setYear(nextYear);
    const nextCountry = params.get("country");
    if (nextCountry && countries.includes(nextCountry)) setCountry(nextCountry);
    const nextSort = params.get("sort");
    if (nextSort && SORTS.some((item) => item.value === nextSort)) setSort(nextSort);
    setUrlFiltersReady(true);
  }, [genres, countries]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const showTvRows =
    kind === "tv" && selectedGenre === "All" && year === "any year" && country === "anywhere" && sort === "popular";
  const showMovieDefault =
    kind === "movie" && selectedGenre === "All" && year === "any year" && country === "anywhere" && sort === "popular";
  const pagedMovieGrid = kind === "movie" && !showMovieDefault;

  useEffect(() => {
    if (!urlFiltersReady) return;
    const key = `${selectedGenre}|${year}|${country}|${sort}`;
    if (previousFilters.current === null) {
      previousFilters.current = key;
      return;
    }
    if (previousFilters.current !== key) {
      previousFilters.current = key;
      const params = new URLSearchParams(window.location.search);
      if (selectedGenre !== "All") params.set("genre", selectedGenre);
      else params.delete("genre");
      if (year !== "any year") params.set("year", year);
      else params.delete("year");
      if (country !== "anywhere") params.set("country", country);
      else params.delete("country");
      if (sort !== "popular") params.set("sort", sort);
      else params.delete("sort");
      params.delete("page");
      const query = params.toString();
      const path = window.location.pathname || pathname;
      router.replace(query ? `${path}?${query}` : path, { scroll: false });
      resetPage();
    }
  }, [selectedGenre, year, country, sort, resetPage, urlFiltersReady, pathname, router]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    if (showTvRows) {
      fetch("/api/tv/rows/", { signal: controller.signal })
        .then(async (response) => {
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Could not load series");
          setTvRows(data.rows || null);
          setItems([]);
        })
        .catch((err: unknown) => {
          if ((err as { name?: string }).name === "AbortError") return;
          setError(err instanceof Error ? err.message : "Could not load series");
          setTvRows(null);
        })
        .finally(() => setLoading(false));
      return () => controller.abort();
    }

    const baseParams = {
      kind,
      genre: selectedGenre,
      year,
      country,
    };

    const loadBrowse = (nextSort: string, paging?: { page: number; pageSize: number }) => {
      const params = new URLSearchParams({ ...baseParams, sort: nextSort });
      if (paging) {
        params.set("page", String(paging.page));
        params.set("pageSize", String(paging.pageSize));
      }
      return fetch(`/api/browse/?${params.toString()}`, { signal: controller.signal }).then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load titles");
        return data as { results?: MediaItem[]; total?: number; totalPages?: number; page?: number };
      });
    };

    if (pagedMovieGrid && !pageSize) {
      setLoading(true);
      return;
    }

    const request = showMovieDefault
      ? Promise.all([loadBrowse("newest"), loadBrowse("popular")]).then(([latestResults, popularResults]) => {
          setFilteredLatest(latestResults.results || []);
          setFilteredPopular(popularResults.results || []);
          setItems([]);
          setTvRows(null);
        })
      : kind === "tv" || kind === "movie"
        ? Promise.all([
            loadBrowse("newest"),
            loadBrowse("popular"),
            loadBrowse(sort, pagedMovieGrid ? { page, pageSize } : undefined),
          ]).then(([latestResults, popularResults, gridResults]) => {
            setFilteredLatest(latestResults.results || []);
            setFilteredPopular(popularResults.results || []);
            setItems(gridResults.results || []);
            setTotal(gridResults.total || gridResults.results?.length || 0);
            setTotalPages(gridResults.totalPages || 1);
            setTvRows(null);
            if (pagedMovieGrid && gridResults.page && gridResults.page !== page) setPage(gridResults.page);
          })
        : loadBrowse(sort).then((data) => {
            setItems(data.results || []);
            setTvRows(null);
            setFilteredLatest([]);
            setFilteredPopular([]);
          });

    request
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load titles");
        setItems([]);
        setFilteredLatest([]);
        setFilteredPopular([]);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [kind, selectedGenre, year, country, sort, showTvRows, showMovieDefault, pagedMovieGrid, page, pageSize, setPage]);

  const trendingItems = useMemo(() => items.slice(0, kind === "tv" ? 15 : 24), [items, kind]);
  const typeLabel = kind === "movie" ? "movies" : kind === "tv" ? "series" : "anime";
  const typeNoun = kind === "movie" ? "movies" : kind === "tv" ? "series" : "anime";
  const railHeading =
    selectedGenre !== "All"
      ? `${selectedGenre} ${typeNoun}`
      : sort === "newest"
        ? `Latest ${typeNoun}`
        : sort === "rating"
          ? `Top rated ${typeNoun}`
          : `Popular ${typeNoun}`;
  const filteredLatestHeading =
    selectedGenre !== "All" ? `Latest ${selectedGenre} ${typeNoun}` : `Latest ${typeNoun}`;
  const filteredPopularHeading =
    selectedGenre !== "All" ? `Popular ${selectedGenre} ${typeNoun}` : `Popular ${typeNoun}`;
  const isFiltered =
    selectedGenre !== "All" || year !== "any year" || country !== "anywhere";
  const activeSortLabel = SORTS.find((s) => s.value === sort)?.label ?? "most popular first";

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-[56px] text-[14px] md:pb-[64px] md:text-[15px]">
      <div className="h-[88px] md:h-[124px]" aria-hidden="true" />
      <header
        ref={headerRef}
        className="pb-[12px] md:pb-[27px]"
        style={{ marginLeft: "var(--gutter)", marginRight: "var(--gutter)" }}
      >
        <h1 className="sentence max-w-[1120px] text-[30px] font-bold leading-[1.18] tracking-[-0.03em] text-[#8c8c8c] md:text-[44px] lg:text-[56px] lg:leading-[1.12] lg:tracking-[-0.035em]">
          <span className="slot">All kinds of</span>{" "}
          <span className="slot relative">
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
                    {opt.value === kind && <Check className="h-4 w-4 text-[#c9fb00]" />}
                  </button>
                ))}
              </div>
            )}
          </span>
          <br className="md:hidden" />
          {", "}
          <span className="slot relative">
            from{" "}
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
                      {y === year && <Check className="h-4 w-4 text-[#c9fb00]" />}
                    </button>
                  ))}
                </div>
              )}
            </span>
          </span>
          {kind !== "anime" && (
            <>
              {", "}
              <span className="slot relative">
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
                      {countries.map((c) => (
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
                          {c === country && <Check className="h-4 w-4 text-[#c9fb00]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </span>
              </span>
            </>
          )}
          {", "}
          <span className="slot relative">
            <span className="relative inline">
              <button
                type="button"
                aria-expanded={openMenu === "sort"}
                onClick={() => setOpenMenu(openMenu === "sort" ? null : "sort")}
                className="filter-trigger"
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
                      {s.value === sort && <Check className="h-4 w-4 text-[#c9fb00]" />}
                    </button>
                  ))}
                </div>
              )}
            </span>
          </span>
        </h1>
        <p className="mt-4 text-[14px] leading-snug text-[#8c8c8c] md:mt-5 md:text-[15px]">
          Filter by type, year, country, and sort order. Movies and series come from TMDB. Anime comes from AniList.
        </p>
      </header>

      <div className="flex items-center gap-[6px] overflow-x-auto no-scrollbar pb-1" style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}>
        {genres.map((genre) => {
          const active = selectedGenre === genre;
          return (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-white text-[#0f0f0f] font-semibold"
                  : "bg-[#ffffff0b] text-[#f2f2f2] border border-[#ffffff0b] hover:bg-[#ffffff10]"
              }`}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {showTvRows ? (
        <div className="mt-8 space-y-10 md:mt-[55px]">
          {loading ? (
            <p className="gutter-x text-[#8c8c8c]">Loading series…</p>
          ) : error ? (
            <div className="gutter-x rounded-[12px] border border-white/[0.08] bg-[#ffffff0b] py-16 text-center text-[14px] text-[#8c8c8c]">
              {error}
            </div>
          ) : (
            ([
              ["Latest series", tvRows?.latestSeries],
              ["Popular series", tvRows?.popularSeries],
              ["Latest K-Drama", tvRows?.latestKDrama],
              ["Popular K-Drama", tvRows?.popularKDrama],
              ["Latest C-Drama", tvRows?.latestCDrama],
              ["Popular C-Drama", tvRows?.popularCDrama],
              ["Latest J-Drama", tvRows?.latestJDrama],
              ["Popular J-Drama", tvRows?.popularJDrama],
            ] as [string, MediaItem[] | undefined][]).map(([title, rowItems]) => (
              <section key={String(title)}>
                <RowHeading title={String(title)} href={seeAllHref("tv", String(title))} />
                <ScrollRow trackClassName="gap-2.5">
                  {(rowItems || []).map((item) => (
                    <MediaCard
                      key={`${title}-${item.mediaKey}`}
                      item={item}
                      layout="rail"
                      metaMode="episode"
                      titleScale="browse"
                      className="w-[240px] md:w-[154px]"
                    />
                  ))}
                </ScrollRow>
              </section>
            ))
          )}
        </div>
      ) : showMovieDefault ? (
        <div className="mt-8 space-y-10 md:mt-[55px]">
          {loading ? (
            <p className="gutter-x text-[#8c8c8c]">Loading movies…</p>
          ) : error ? (
            <div className="gutter-x rounded-[12px] border border-white/[0.08] bg-[#ffffff0b] py-16 text-center text-[14px] text-[#8c8c8c]">
              {error}
            </div>
          ) : (
            ([
              ["Latest movies", filteredLatest, "/browse/movie/latest/"],
              ["Popular movies", filteredPopular, "/browse/movie/popular/"],
            ] as [string, MediaItem[], string][]).map(([title, rowItems, href]) => (
              <section key={title}>
                <RowHeading title={title} href={href} />
                <div
                  className="grid grid-cols-3 gap-x-1.5 gap-y-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-11 [&>*]:min-w-0"
                  style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
                >
                  {rowItems.slice(0, 33).map((item) => (
                    <MediaCard
                      key={`${title}-${item.mediaKey}`}
                      item={item}
                      layout="portrait"
                      metaMode="rating"
                      titleScale="browse"
                      density="hub"
                      className="w-full min-w-0"
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      ) : (
        <>
      {kind === "tv" || kind === "movie" ? (
        <div className="mt-8 space-y-10 md:mt-[55px]">
          {([
            [filteredLatestHeading, filteredLatest],
            [filteredPopularHeading, filteredPopular],
          ] as [string, MediaItem[]][]).map(([title, rowItems]) => (
            <section key={String(title)}>
              <RowHeading title={String(title)} href={seeAllHref(kind, String(title))} />
              <ScrollRow trackClassName="gap-2.5">
                {rowItems.slice(0, 18).map((item) => (
                  <MediaCard
                    key={`${title}-${item.mediaKey}`}
                    item={item}
                    layout="rail"
                    metaMode={kind === "movie" ? "rating" : "episode"}
                    titleScale="browse"
                    className="w-[240px] md:w-[154px]"
                  />
                ))}
              </ScrollRow>
            </section>
          ))}
        </div>
      ) : (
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
              key={item.mediaKey}
              item={item}
              layout="rail"
              metaMode={kind === "anime" ? "anime-type" : "episode"}
              titleScale="browse"
              className="w-[240px] md:w-[154px]"
            />
          ))}
        </ScrollRow>
      </section>
      )}

      <section className="gutter-x mt-8 md:mt-[63px]">
        <div className="mb-4 mt-[11px] flex flex-wrap items-center justify-between gap-3 md:mb-5">
          <p className="text-[14px] text-[#8c8c8c] md:text-[15px]">
            {loading ? "Loading titles…" : (
              <>
                Showing <strong className="font-semibold text-white">{items.length}</strong>
                {pagedMovieGrid ? <> out of <strong className="font-semibold text-white">{total}</strong></> : <> titles</>}
              </>
            )}
          </p>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
            {isFiltered && (
              <button
                type="button"
                onClick={() => {
                  setSelectedGenre("All");
                  setYear("any year");
                  setCountry("anywhere");
                }}
                className="text-[13px] font-medium text-[#c9fb00] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
            {pagedMovieGrid && !loading && !error ? (
              <Pagination page={page} totalPages={totalPages} total={total} shown={items.length} showCount={false} onPage={setPage} />
            ) : null}
          </div>
        </div>

        {error ? (
          <div className="rounded-[12px] border border-white/[0.08] bg-[#ffffff0b] py-16 text-center text-[14px] text-[#8c8c8c]">
            {error}
          </div>
        ) : items.length === 0 && !loading && (!pagedMovieGrid || pageSize > 0) ? (
          <div className="rounded-[12px] border border-white/[0.08] bg-[#ffffff0b] py-16 text-center text-[14px] text-[#8c8c8c]">
            No titles match those filters yet. Try resetting or choosing another genre.
          </div>
        ) : (
          <div
            ref={pagedMovieGrid ? gridRef : undefined}
            className="grid scroll-mt-[96px] grid-cols-3 gap-x-1.5 gap-y-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-11 [&>*]:min-w-0"
          >
            {items.map((item) => (
              <MediaCard
                key={item.mediaKey}
                item={item}
                layout="portrait"
                metaMode={kind === "anime" ? "anime-type" : kind === "tv" ? "episode" : "rating"}
                titleScale="browse"
                density="hub"
                className="w-full min-w-0"
              />
            ))}
          </div>
        )}
      </section>
        </>
      )}
    </main>
  );
}
