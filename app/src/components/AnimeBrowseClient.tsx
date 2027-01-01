"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { ANIME_GENRES, MediaItem, SORTS, YEARS, tmdbImage, uniqueMediaItems } from "@/lib/media";
import { MediaCard } from "./MediaCard";
import { HomeBillboard } from "./HomeBillboard";
import { Pagination, useGridPagination } from "./Pagination";

interface ScheduleItem {
  id: string;
  title: string;
  episode: number;
  airingAt: number;
  posterPath?: string | null;
}

type OpenMenu = "type" | "year" | "sort" | null;

function formatAiring(timestamp: number) {
  return new Date(timestamp * 1000).toLocaleString(undefined, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AnimeBrowseClient() {
  const router = useRouter();
  const headerRef = useRef<HTMLDivElement>(null);
  const [latest, setLatest] = useState<MediaItem[]>([]);
  const [popular, setPopular] = useState<MediaItem[]>([]);
  const [movies, setMovies] = useState<MediaItem[]>([]);
  const [movieLatest, setMovieLatest] = useState<MediaItem[]>([]);
  const [moviePopular, setMoviePopular] = useState<MediaItem[]>([]);
  const [trending, setTrending] = useState<MediaItem[]>([]);
  const [trendingSeason, setTrendingSeason] = useState<string>("");
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [movieError, setMovieError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [moviesLoading, setMoviesLoading] = useState(true);
  const [genre, setGenre] = useState("All");
  const [year, setYear] = useState("any year");
  const [sort, setSort] = useState("popular");
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [latestPage, setLatestPage] = useState(1);
  const [latestLoading, setLatestLoading] = useState(true);
  const [movieTotal, setMovieTotal] = useState(0);
  const [movieTotalPages, setMovieTotalPages] = useState(1);
  const { gridRef, page, pageSize, setPage, resetPage } = useGridPagination();
  const previousMovieFilters = useRef<string | null>(null);

  const activeSortLabel = SORTS.find((item) => item.value === sort)?.label ?? "most popular first";

  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetch("/api/browse/?kind=anime&sort=popular&format=series", { signal: controller.signal }).then((response) => response.json()),
      fetch("/api/anime/schedule/", { signal: controller.signal }).then((response) => response.json()),
      fetch("/api/anime/trending/", { signal: controller.signal }).then((response) => response.json()),
    ])
      .then(([popularData, scheduleData, trendingData]) => {
        if (popularData.error) throw new Error(popularData.error);
        setPopular((popularData.results || []).slice(0, 18));
        setSchedule(scheduleData.results || []);
        setTrending((trendingData.results || []).slice(0, 10));
        if (trendingData.season && trendingData.seasonYear) {
          const seasonLabel = String(trendingData.season).charAt(0) + String(trendingData.season).slice(1).toLowerCase();
          setTrendingSeason(`${seasonLabel} ${trendingData.seasonYear}`);
        }
      })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load anime");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLatestLoading(true);
    fetch(`/api/browse/?kind=anime&sort=newest&format=series&page=${latestPage}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load latest anime");
        setLatest(data.results || []);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load latest anime");
        setLatest([]);
      })
      .finally(() => setLatestLoading(false));
    return () => controller.abort();
  }, [latestPage]);

  useEffect(() => {
    const key = `${genre}|${year}|${sort}`;
    if (previousMovieFilters.current === null) {
      previousMovieFilters.current = key;
      return;
    }
    if (previousMovieFilters.current !== key) {
      previousMovieFilters.current = key;
      const params = new URLSearchParams(window.location.search);
      params.delete("page");
      const query = params.toString();
      router.replace(query ? `${window.location.pathname}?${query}` : window.location.pathname, { scroll: false });
      resetPage();
    }
  }, [genre, year, sort, resetPage, router]);

  useEffect(() => {
    const controller = new AbortController();
    setMoviesLoading(true);
    setMovieError(null);
    if (!pageSize) return () => controller.abort();
    const moviesFiltered = genre !== "All" || year !== "any year" || sort !== "popular";
    const loadMovies = (nextSort: string, paging?: { page: number; pageSize: number }) => {
      const nextParams = new URLSearchParams({
        kind: "anime",
        format: "movie",
        genre,
        year,
        sort: nextSort,
      });
      if (paging) {
        nextParams.set("page", String(paging.page));
        nextParams.set("pageSize", String(paging.pageSize));
      }
      return fetch(`/api/browse/?${nextParams.toString()}`, { signal: controller.signal }).then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load anime movies");
        return data as { results?: MediaItem[]; total?: number; totalPages?: number; page?: number };
      });
    };
    const request = moviesFiltered
      ? Promise.all([loadMovies("newest"), loadMovies("popular"), loadMovies(sort, { page, pageSize })]).then(
          ([latestResults, popularResults, gridResults]) => {
            setMovieLatest(latestResults.results || []);
            setMoviePopular(popularResults.results || []);
            setMovies(gridResults.results || []);
            setMovieTotal(gridResults.total || 0);
            setMovieTotalPages(gridResults.totalPages || 1);
            if (gridResults.page && gridResults.page !== page) setPage(gridResults.page);
          }
        )
      : loadMovies(sort, { page, pageSize }).then((gridResults) => {
          setMovieLatest([]);
          setMoviePopular([]);
          setMovies(gridResults.results || []);
          setMovieTotal(gridResults.total || 0);
          setMovieTotalPages(gridResults.totalPages || 1);
          if (gridResults.page && gridResults.page !== page) setPage(gridResults.page);
        });
    request
      .then(() => undefined)
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === "AbortError") return;
        setMovieError(err instanceof Error ? err.message : "Could not load anime movies");
        setMovies([]);
        setMovieLatest([]);
        setMoviePopular([]);
      })
      .finally(() => setMoviesLoading(false));
    return () => controller.abort();
  }, [genre, year, sort, page, pageSize, setPage]);

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-[56px] text-[14px] md:pb-[64px] md:text-[15px]">
      <h1 className="sr-only">Anime</h1>
      <HomeBillboard slides={trending.slice(0, 6)} />
      <div
        className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"
        style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
      >
        <div className="min-w-0">
          {error && (
            <div className="mt-8 rounded-[12px] border border-white/[0.08] bg-[#ffffff0b] py-16 text-center text-[14px] text-[#8c8c8c]">
              {error}
            </div>
          )}

          <section className="mt-8">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-[18px] font-semibold text-[#f2f2f2] md:text-[22px]">Latest anime</h2>
              <div className="flex min-w-0 w-full items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={latestPage <= 1}
                  onClick={() => setLatestPage((page) => Math.max(1, page - 1))}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-white disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto no-scrollbar sm:flex-none">
                  {[1, 2, 3, 4, 5].map((page) => (
                    <button
                      key={page}
                      type="button"
                      aria-label={`Latest anime page ${page}`}
                      onClick={() => setLatestPage(page)}
                      className={`h-9 w-9 shrink-0 rounded-full text-[12px] font-medium ${
                        latestPage === page ? "bg-white text-[#0f0f0f]" : "bg-[#ffffff0b] text-[#f2f2f2]"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={latestPage >= 5}
                  onClick={() => setLatestPage((page) => Math.min(5, page + 1))}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-white disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            {latestLoading ? (
              <p className="text-[#8c8c8c]">Loading latest anime…</p>
            ) : latest.length === 0 ? (
              <p className="text-[#8c8c8c]">No latest anime titles are listed on this page.</p>
            ) : (
              <div className="grid grid-cols-3 gap-x-1.5 gap-y-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 2xl:grid-cols-9 [&>*]:min-w-0">
                {uniqueMediaItems(latest).map((item) => (
                  <MediaCard key={item.mediaKey} item={item} layout="portrait" metaMode="episode" titleScale="browse" density="hub" className="w-full min-w-0" />
                ))}
              </div>
            )}
          </section>

          <section className="mt-10">
            <h2 className="mb-4 text-[18px] font-semibold text-[#f2f2f2] md:text-[22px]">Popular anime</h2>
            {loading ? (
              <p className="text-[#8c8c8c]">Loading popular anime…</p>
            ) : (
              <div className="grid grid-cols-3 gap-x-1.5 gap-y-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 2xl:grid-cols-9 [&>*]:min-w-0">
                {uniqueMediaItems(popular).map((item) => (
                  <MediaCard key={`popular-${item.mediaKey}`} item={item} layout="portrait" metaMode="anime-type" titleScale="browse" density="hub" className="w-full min-w-0" />
                ))}
              </div>
            )}
          </section>

          <section className="mt-10" ref={headerRef}>
            <h2 className="sr-only">Anime movies</h2>
            <h3 className="sentence max-w-[1120px] text-[26px] font-bold leading-[1.18] tracking-[-0.03em] text-[#8c8c8c] md:text-[36px] lg:text-[44px]">
              <span className="slot">All kinds of</span>{" "}
              <span className="slot relative">
                <button
                  type="button"
                  aria-expanded={openMenu === "type"}
                  onClick={() => setOpenMenu(openMenu === "type" ? null : "type")}
                  className="filter-trigger"
                >
                  <span>anime movies</span>
                  <ChevronDown className="h-6 w-6 opacity-75" />
                </button>
                {openMenu === "type" && (
                  <div className="animate-slide-down absolute left-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-[12px] border border-[#ffffff10] bg-[#ffffff0b] py-1.5 text-[16px] font-medium tracking-normal shadow-2xl">
                    {[
                      { label: "movies", href: "/browse/movie/" },
                      { label: "series", href: "/browse/tv/" },
                      { label: "anime", href: "/browse/anime/" },
                    ].map((opt) => (
                      <button
                        key={opt.href}
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          router.push(opt.href);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-[#ffffff10] cursor-pointer"
                      >
                        <span className="capitalize">{opt.label}</span>
                        {opt.label === "anime" && <Check className="h-4 w-4 text-[#c9fb00]" />}
                      </button>
                    ))}
                  </div>
                )}
              </span>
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
                      {YEARS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setYear(item);
                            setOpenMenu(null);
                          }}
                          className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-[#ffffff10] cursor-pointer"
                        >
                          <span>{item}</span>
                          {item === year && <Check className="h-4 w-4 text-[#c9fb00]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </span>
              </span>
              {", "}
              <span className="slot">made in Japan</span>
              {", "}
              <span className="slot relative">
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
                    {SORTS.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setSort(item.value);
                          setOpenMenu(null);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2 text-left text-white hover:bg-[#ffffff10] cursor-pointer"
                      >
                        <span>{item.label}</span>
                        {item.value === sort && <Check className="h-4 w-4 text-[#c9fb00]" />}
                      </button>
                    ))}
                  </div>
                )}
              </span>
            </h3>
            <div className="mt-5 flex items-center gap-[6px] overflow-x-auto no-scrollbar pb-1">
              {ANIME_GENRES.map((item) => {
                const active = genre === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setGenre(item)}
                    className={`h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-white text-[#0f0f0f] font-semibold"
                        : "bg-[#ffffff0b] text-[#f2f2f2] border border-[#ffffff0b] hover:bg-[#ffffff10]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <div className="mt-6">
              {movieError ? (
                <p className="text-[#8c8c8c]">{movieError}</p>
              ) : (
                <>
                  {(genre !== "All" || year !== "any year" || sort !== "popular") && !moviesLoading && (
                    <div className="mb-8 space-y-8">
                      <div>
                        <h4 className="mb-4 text-[18px] font-semibold text-[#f2f2f2]">
                          {genre !== "All" ? `Latest ${genre} anime movies` : "Latest anime movies"}
                        </h4>
                        <div className="grid grid-cols-3 gap-x-1.5 gap-y-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 2xl:grid-cols-9 [&>*]:min-w-0">
                          {uniqueMediaItems(movieLatest).slice(0, 12).map((item) => (
                            <MediaCard key={`movie-latest-${item.mediaKey}`} item={item} layout="portrait" metaMode="anime-type" titleScale="browse" density="hub" className="w-full min-w-0" />
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="mb-4 text-[18px] font-semibold text-[#f2f2f2]">
                          {genre !== "All" ? `Popular ${genre} anime movies` : "Popular anime movies"}
                        </h4>
                        <div className="grid grid-cols-3 gap-x-1.5 gap-y-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 2xl:grid-cols-9 [&>*]:min-w-0">
                          {uniqueMediaItems(moviePopular).slice(0, 12).map((item) => (
                            <MediaCard key={`movie-popular-${item.mediaKey}`} item={item} layout="portrait" metaMode="anime-type" titleScale="browse" density="hub" className="w-full min-w-0" />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h4 className="text-[18px] font-semibold text-[#f2f2f2]">Anime movies</h4>
                    {!moviesLoading ? (
                      <Pagination
                        page={page}
                        totalPages={movieTotalPages}
                        total={movieTotal}
                        shown={movies.length}
                        onPage={setPage}
                      />
                    ) : null}
                  </div>
                  {moviesLoading ? <p className="mb-3 text-[#8c8c8c]">Loading anime movies…</p> : null}
                  {!moviesLoading && movies.length === 0 ? (
                    <p className="text-[#8c8c8c]">No Japanese anime movies match those filters.</p>
                  ) : null}
                  <div
                    ref={gridRef}
                    className="grid scroll-mt-[96px] grid-cols-3 gap-x-1.5 gap-y-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 2xl:grid-cols-9 [&>*]:min-w-0"
                  >
                    {uniqueMediaItems(movies).map((item) => (
                      <MediaCard key={`movie-${item.mediaKey}`} item={item} layout="portrait" metaMode="anime-type" titleScale="browse" density="hub" className="w-full min-w-0" />
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-[88px] lg:self-start">
          <div className="rounded-[14px] border border-white/[0.08] bg-[#181818] p-4">
            <h2 className="text-[18px] font-semibold text-white">Anime schedule</h2>
            <p className="mt-1 text-[12px] text-[#8c8c8c]">Episodes airing in the next 24 hours</p>
            <div className="mt-4 space-y-3">
              {schedule.length === 0 && !loading ? (
                <p className="text-[13px] text-[#8c8c8c]">No upcoming episodes are listed right now.</p>
              ) : (
                schedule.map((entry) => {
                  const poster = tmdbImage(entry.posterPath, "w342");
                  return (
                    <Link
                      prefetch={false}
                      key={`${entry.id}-${entry.episode}-${entry.airingAt}`}
                      href={`/anime/${entry.id}/`}
                      className="flex items-center gap-3 rounded-[10px] p-1.5 transition-colors hover:bg-white/[0.06]"
                    >
                      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-[6px] bg-[#101010]">
                        {poster ? <img src={poster} alt="" className="h-full w-full object-cover" /> : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-white">{entry.title}</p>
                        <p className="mt-0.5 text-[12px] text-[#8c8c8c]">
                          Episode {entry.episode} · {formatAiring(entry.airingAt)}
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-[14px] border border-white/[0.08] bg-[#181818] p-4">
            <h2 className="text-[18px] font-semibold text-white">Top 10 trending</h2>
            <p className="mt-1 text-[12px] text-[#8c8c8c]">
              {trendingSeason ? `${trendingSeason} season` : "Current season"} Japanese anime
            </p>
            <div className="mt-4 space-y-3">
              {trending.length === 0 && !loading ? (
                <p className="text-[13px] text-[#8c8c8c]">Trending titles are unavailable right now.</p>
              ) : (
                trending.map((item, index) => {
                  const poster = tmdbImage(item.posterPath, "w342");
                  return (
                    <Link
                      prefetch={false}
                      key={item.mediaKey}
                      href={`/anime/${item.id}/`}
                      className="flex items-center gap-3 rounded-[10px] p-1.5 transition-colors hover:bg-white/[0.06]"
                    >
                      <span className="w-5 shrink-0 text-center text-[16px] font-semibold text-white">{index + 1}</span>
                      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-[6px] bg-[#101010]">
                        {poster ? <img src={poster} alt="" className="h-full w-full object-cover" /> : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-white">{item.title}</p>
                        <p className="mt-0.5 text-[12px] text-[#8c8c8c]">
                          {item.year || "—"} · {item.tmdbType === "movie" ? "Movie" : "TV"}
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
