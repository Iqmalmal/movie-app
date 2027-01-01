import "server-only";
import {
  CastMember,
  EpisodeItem,
  MediaItem,
  MediaKind,
  SeasonItem,
  TmdbType,
  mediaKey,
  uniqueMediaItems,
} from "./media";

const TMDB_BASE = "https://api.themoviedb.org/3";

const MOVIE_GENRE_IDS: Record<string, number> = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Music: 10402,
  Mystery: 9648,
  Romance: 10749,
  "Science Fiction": 878,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

const TV_GENRE_IDS: Record<string, number> = {
  "Action & Adventure": 10759,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Kids: 10762,
  Mystery: 9648,
  Reality: 10764,
  "Sci-Fi & Fantasy": 10765,
  "War & Politics": 10768,
  Western: 37,
  Action: 10759,
  Adventure: 10759,
  Fantasy: 10765,
  "Science Fiction": 10765,
  Romance: 18,
};

const COUNTRY_CODES: Record<string, string> = {
  "United States": "US",
  "United Kingdom": "GB",
  Japan: "JP",
  "South Korea": "KR",
  China: "CN",
  Thailand: "TH",
  Indonesia: "ID",
  Malaysia: "MY",
  Germany: "DE",
};

interface TmdbListItem {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  origin_country?: string[];
  original_language?: string;
  media_type?: string;
}

interface TmdbVideo {
  key: string;
  name: string;
  site: string;
  type: string;
  official?: boolean;
  published_at?: string;
}

function token() {
  const value = process.env.TMDB_TOKEN;
  if (!value) {
    throw new Error("TMDB_TOKEN is not set in .env.local");
  }
  return value;
}

export function hasTmdbToken() {
  return Boolean(process.env.TMDB_TOKEN);
}

async function tmdbFetch<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  let response: Response | null = null;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token()}`,
        Accept: "application/json",
      },
      next: { revalidate: 1800 },
    });
    if (response.status !== 429) break;
    await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
  }

  if (!response?.ok) {
    throw new Error(`TMDB request failed (${response?.status || 0}) for ${path}`);
  }

  return response.json() as Promise<T>;
}

function yearFrom(date?: string) {
  if (!date) return 0;
  const year = Number(date.slice(0, 4));
  return Number.isFinite(year) ? year : 0;
}

function formatRuntime(minutes?: number | null) {
  if (!minutes) return undefined;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function pickTrailer(videos?: TmdbVideo[]) {
  const youtube = (videos || []).filter((video) => video.site === "YouTube" && video.key);
  const ranked = [...youtube].sort((a, b) => {
    const score = (video: TmdbVideo) =>
      (video.type === "Trailer" ? 4 : 0) + (video.official ? 2 : 0) + (video.type === "Teaser" ? 1 : 0);
    const byScore = score(b) - score(a);
    if (byScore !== 0) return byScore;
    return (b.published_at || "").localeCompare(a.published_at || "");
  });
  return ranked[0] || null;
}

function kindFrom(tmdbType: TmdbType, genreIds: number[] = [], language?: string, genres: string[] = []): MediaKind {
  const animated = genreIds.includes(16) || genres.includes("Animation");
  if (animated && language === "ja") return "anime";
  return tmdbType;
}

function mapListItem(item: TmdbListItem, forcedType?: TmdbType, forcedKind?: MediaKind): MediaItem | null {
  const tmdbType: TmdbType | null =
    forcedType ||
    (item.media_type === "movie" || item.title ? "movie" : item.media_type === "tv" || item.name ? "tv" : null);
  if (!tmdbType || item.media_type === "person") return null;

  const title = item.title || item.name;
  if (!title) return null;

  const date = item.release_date || item.first_air_date;
  const kind = forcedKind || kindFrom(tmdbType, item.genre_ids, item.original_language);

  return {
    id: String(item.id),
    mediaKey: mediaKey(tmdbType, item.id),
    tmdbType,
    title,
    kind,
    year: yearFrom(date),
    rating: Number((item.vote_average || 0).toFixed(1)),
    ageRating: tmdbType === "movie" ? "NR" : "TV",
    country: item.origin_country?.[0] || (item.original_language === "ja" ? "JP" : ""),
    genres: [],
    description: item.overview || "No overview is available for this title.",
    cast: [],
    posterPath: item.poster_path,
    backdropPath: item.backdrop_path,
    airDate: date,
  };
}

function isAnimeCatalogTitle(item: TmdbListItem) {
  const language = item.original_language || "";
  return Boolean(item.genre_ids?.includes(16) && (language === "ja" || language === "zh" || language === "cn" || language === "ko"));
}

function mapList(items: TmdbListItem[] = [], forcedType?: TmdbType, forcedKind?: MediaKind) {
  const source = forcedKind === "movie" || forcedKind === "tv" ? items.filter((item) => !isAnimeCatalogTitle(item)) : items;
  return uniqueMediaItems(
    source
      .map((item) => mapListItem(item, forcedType, forcedKind))
      .filter((item): item is MediaItem => Boolean(item))
  );
}

async function tmdbList(path: string, forcedType: TmdbType, forcedKind: MediaKind, pages = 2) {
  const pagesData = await Promise.all(
    Array.from({ length: pages }, (_, index) =>
      tmdbFetch<{ results: TmdbListItem[] }>(path, { page: index + 1 })
    )
  );
  return mapList(
    pagesData.flatMap((page) => page.results),
    forcedType,
    forcedKind
  );
}

export async function getTrending(window: "day" | "week" = "week") {
  const data = await tmdbFetch<{ results: TmdbListItem[] }>(`/trending/all/${window}`);
  return mapList(data.results);
}

export async function getTrendingKind(kind: "movie" | "tv", window: "day" | "week" = "week") {
  const data = await tmdbFetch<{ results: TmdbListItem[] }>(`/trending/${kind}/${window}`);
  return mapList(data.results, kind, kind);
}

export async function getRecommendations(kind: "movie" | "tv", id: string) {
  const data = await tmdbFetch<{ results: TmdbListItem[] }>(`/${kind}/${id}/recommendations`);
  return mapList(data.results, kind, kind).slice(0, 18);
}

export async function getPopularMovies() {
  return tmdbList("/movie/popular", "movie", "movie");
}

export async function getNowPlayingMovies() {
  return tmdbList("/movie/now_playing", "movie", "movie");
}

export async function getTopRatedMovies() {
  return tmdbList("/movie/top_rated", "movie", "movie");
}

export async function getPopularTv() {
  return tmdbList("/tv/popular", "tv", "tv");
}

export async function getOnTheAirTv() {
  return tmdbList("/tv/on_the_air", "tv", "tv");
}

export async function getTopRatedTv() {
  return tmdbList("/tv/top_rated", "tv", "tv");
}

export async function getAnime(kind: "tv" | "movie" = "tv") {
  const data = await tmdbFetch<{ results: TmdbListItem[] }>(`/discover/${kind}`, {
    with_genres: 16,
    with_original_language: "ja",
    sort_by: "popularity.desc",
  });
  return mapList(data.results, kind, "anime");
}

export async function getMovieGenres() {
  const data = await tmdbFetch<{ genres: { id: number; name: string }[] }>("/genre/movie/list");
  return data.genres;
}

function animeSearchQueries(title: string) {
  const trimmed = title.trim();
  const withoutSeason = trimmed
    .replace(/\s+\d+(st|nd|rd|th)\s+season$/i, "")
    .replace(/\s+season\s+\d+$/i, "")
    .replace(/\s+part\s+\d+$/i, "")
    .trim();
  const beforeColon = withoutSeason.split(":")[0]?.trim();
  return [...new Set([trimmed, withoutSeason, beforeColon].filter(Boolean))];
}

async function searchAnimeBackdrop(title: string, year: number, tmdbType: TmdbType) {
  const path = tmdbType === "movie" ? "/search/movie" : "/search/tv";
  const data = await tmdbFetch<{ results: TmdbListItem[] }>(path, {
    query: title,
    include_adult: "false",
  });
  const ranked = (data.results || [])
    .filter((item) => item.backdrop_path)
    .map((item) => {
      const itemYear = yearFrom(item.release_date || item.first_air_date);
      const yearDelta = year && itemYear ? Math.abs(itemYear - year) : 3;
      const languageScore = item.original_language === "ja" ? 0 : 2;
      return { item, score: yearDelta + languageScore };
    })
    .sort((a, b) => a.score - b.score);
  const match = ranked[0]?.item;
  if (!match?.backdrop_path) return null;
  const matchYear = yearFrom(match.release_date || match.first_air_date);
  const matchTitle = (match.title || match.name || "").toLowerCase();
  const queryTitle = title.trim().toLowerCase();
  const titlesAlign = Boolean(matchTitle) && (queryTitle.includes(matchTitle) || matchTitle.includes(queryTitle));
  if (year && matchYear && Math.abs(matchYear - year) > 1 && !titlesAlign) {
    return null;
  }
  return match.backdrop_path;
}

export async function findAnimeHeroBackdrop(title: string, year: number, tmdbType: TmdbType) {
  if (!title.trim() || !hasTmdbToken()) return null;
  for (const query of animeSearchQueries(title)) {
    const backdrop = await searchAnimeBackdrop(query, year, tmdbType);
    if (backdrop) return backdrop;
  }
  return null;
}

export async function searchMulti(query: string) {
  if (!query.trim()) return [];
  const data = await tmdbFetch<{ results: TmdbListItem[] }>("/search/multi", {
    query: query.trim(),
    include_adult: "false",
  });
  return mapList(data.results.filter((item) => !isAnimeCatalogTitle(item))).slice(0, 12);
}

export async function discoverBrowse(options: {
  kind: MediaKind;
  genre?: string;
  year?: string;
  country?: string;
  sort?: string;
}) {
  const tmdbType: TmdbType = options.kind === "movie" ? "movie" : "tv";
  const genreMap = options.kind === "movie" ? MOVIE_GENRE_IDS : TV_GENRE_IDS;
  const sort =
    options.sort === "rating"
      ? "vote_average.desc"
      : options.sort === "newest"
        ? tmdbType === "movie"
          ? "primary_release_date.desc"
          : "first_air_date.desc"
        : "popularity.desc";

  const params: Record<string, string | number | undefined> = {
    sort_by: sort,
    include_adult: "false",
    "vote_count.gte": options.sort === "rating" ? 200 : options.sort === "newest" ? 10 : undefined,
  };

  if (options.sort === "newest") {
    const today = new Date().toISOString().slice(0, 10);
    params[tmdbType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = today;
  }

  if (options.kind === "anime") {
    params.with_genres = 16;
    params.with_original_language = "ja";
    if (options.genre && options.genre !== "All" && options.genre !== "Animation") {
      const extra = genreMap[options.genre];
      if (extra) params.with_genres = `16,${extra}`;
    }
  } else if (options.genre && options.genre !== "All") {
    params.with_genres = genreMap[options.genre];
  }

  if (options.country && options.country !== "anywhere") {
    params.with_origin_country = COUNTRY_CODES[options.country];
  }

  if (options.year && options.year !== "any year") {
    if (options.year === "2020s") {
      params[tmdbType === "movie" ? "primary_release_date.gte" : "first_air_date.gte"] = "2020-01-01";
    } else if (options.year === "2010s") {
      params[tmdbType === "movie" ? "primary_release_date.gte" : "first_air_date.gte"] = "2010-01-01";
      params[tmdbType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = "2019-12-31";
    } else if (options.year === "2000s") {
      params[tmdbType === "movie" ? "primary_release_date.gte" : "first_air_date.gte"] = "2000-01-01";
      params[tmdbType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = "2009-12-31";
    } else if (options.year === "1990s & older") {
      params[tmdbType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = "1999-12-31";
    } else if (/^\d{4}$/.test(options.year)) {
      params[tmdbType === "movie" ? "primary_release_year" : "first_air_date_year"] = options.year;
    }
  }

  const pages = await Promise.all(
    [1, 2].map((page) => tmdbFetch<{ results: TmdbListItem[] }>(`/discover/${tmdbType}`, { ...params, page }))
  );
  return mapList(
    pages.flatMap((entry) => entry.results),
    tmdbType,
    options.kind === "anime" ? "anime" : tmdbType
  );
}

const TMDB_MAX_PAGES = 500;

interface TmdbListPage {
  results?: TmdbListItem[];
  total_pages?: number;
  total_results?: number;
}

export interface PagedTitles {
  results: MediaItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function clampPageSize(pageSize: number) {
  if (!Number.isFinite(pageSize)) return 20;
  return Math.min(250, Math.max(1, Math.floor(pageSize)));
}

function clampPage(page: number) {
  if (!Number.isFinite(page)) return 1;
  return Math.max(1, Math.floor(page));
}

const collectedTitles = new Map<string, { expires: number; promise: Promise<MediaItem[]> }>();

async function collectTmdbTitles(
  cacheKey: string,
  loadPage: (page: number) => Promise<TmdbListPage>,
  forcedType: TmdbType,
  forcedKind: MediaKind
) {
  const cached = collectedTitles.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.promise;

  const promise = (async () => {
    const first = await loadPage(1);
    const totalPages = Math.min(Math.max(first.total_pages || 1, 1), TMDB_MAX_PAGES);
    const raw: TmdbListItem[] = [...(first.results || [])];
    for (let start = 2; start <= totalPages; start += 5) {
      const batch: number[] = [];
      for (let page = start; page < start + 5 && page <= totalPages; page += 1) batch.push(page);
      const loaded = await Promise.all(batch.map((page) => loadPage(page)));
      for (const entry of loaded) raw.push(...(entry.results || []));
    }
    return mapList(raw, forcedType, forcedKind);
  })();

  collectedTitles.set(cacheKey, { expires: Date.now() + 30 * 60 * 1000, promise });
  try {
    return await promise;
  } catch (error) {
    collectedTitles.delete(cacheKey);
    throw error;
  }
}

function paginateTitles(items: MediaItem[], page: number, pageSize: number): PagedTitles {
  const size = clampPageSize(pageSize);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const safePage = Math.min(clampPage(page), totalPages);
  const start = (safePage - 1) * size;
  return {
    results: items.slice(start, start + size),
    total,
    page: safePage,
    pageSize: size,
    totalPages,
  };
}

function discoverParams(options: {
  kind: MediaKind;
  genre?: string;
  year?: string;
  country?: string;
  sort?: string;
}) {
  const tmdbType: TmdbType = options.kind === "movie" ? "movie" : "tv";
  const genreMap = options.kind === "movie" ? MOVIE_GENRE_IDS : TV_GENRE_IDS;
  const sort =
    options.sort === "rating"
      ? "vote_average.desc"
      : options.sort === "newest"
        ? tmdbType === "movie"
          ? "primary_release_date.desc"
          : "first_air_date.desc"
        : "popularity.desc";

  const params: Record<string, string | number | undefined> = {
    sort_by: sort,
    include_adult: "false",
    "vote_count.gte": options.sort === "rating" ? 200 : options.sort === "newest" ? 10 : undefined,
  };

  if (options.sort === "newest") {
    const today = new Date().toISOString().slice(0, 10);
    params[tmdbType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = today;
  }

  if (options.genre && options.genre !== "All") {
    params.with_genres = genreMap[options.genre];
  }

  if (options.country && options.country !== "anywhere") {
    params.with_origin_country = COUNTRY_CODES[options.country];
  }

  if (options.year && options.year !== "any year") {
    if (options.year === "2020s") {
      params[tmdbType === "movie" ? "primary_release_date.gte" : "first_air_date.gte"] = "2020-01-01";
    } else if (options.year === "2010s") {
      params[tmdbType === "movie" ? "primary_release_date.gte" : "first_air_date.gte"] = "2010-01-01";
      params[tmdbType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = "2019-12-31";
    } else if (options.year === "2000s") {
      params[tmdbType === "movie" ? "primary_release_date.gte" : "first_air_date.gte"] = "2000-01-01";
      params[tmdbType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = "2009-12-31";
    } else if (options.year === "1990s & older") {
      params[tmdbType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = "1999-12-31";
    } else if (/^\d{4}$/.test(options.year)) {
      params[tmdbType === "movie" ? "primary_release_year" : "first_air_date_year"] = options.year;
    }
  }

  return { tmdbType, params };
}

export async function discoverBrowsePage(
  options: {
    kind: MediaKind;
    genre?: string;
    year?: string;
    country?: string;
    sort?: string;
  },
  page: number,
  pageSize: number
) {
  const { tmdbType, params } = discoverParams(options);
  const items = await collectTmdbTitles(
    `discover:${tmdbType}:${JSON.stringify(params)}`,
    (nextPage) => tmdbFetch<TmdbListPage>(`/discover/${tmdbType}`, { ...params, page: nextPage }),
    tmdbType,
    tmdbType
  );
  return paginateTitles(items, page, pageSize);
}

function tvCatalogParams(options: {
  sort: "popular" | "newest";
  country?: string;
  language?: string;
  drama?: boolean;
}) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    sort_by: options.sort === "newest" ? "first_air_date.desc" : "popularity.desc",
    include_adult: "false",
    "vote_count.gte": options.sort === "newest" ? 20 : 40,
    "first_air_date.lte": options.sort === "newest" ? today : undefined,
    with_origin_country: options.country,
    with_original_language: options.language,
    with_genres: options.drama ? 18 : undefined,
    without_genres: options.drama ? 16 : undefined,
  };
}

export async function getCatalogPage(options: {
  kind: "movie" | "tv";
  category: TvCatalogCategory;
  focus: "latest" | "popular";
  page: number;
  pageSize: number;
}) {
  const sort = options.focus === "latest" ? "newest" : "popular";
  let items: MediaItem[];
  if (options.kind === "tv" && options.category !== "series") {
    const filters = TV_CATEGORY_FILTERS[options.category];
    const params = tvCatalogParams({ sort, ...filters });
    items = await collectTmdbTitles(
      `catalog-tv:${JSON.stringify(params)}`,
      (page) => tmdbFetch<TmdbListPage>("/discover/tv", { ...params, page }),
      "tv",
      "tv"
    );
  } else if (options.focus === "popular") {
    const path = options.kind === "movie" ? "/movie/popular" : "/tv/popular";
    items = await collectTmdbTitles(
      `catalog-popular:${path}`,
      (page) => tmdbFetch<TmdbListPage>(path, { page }),
      options.kind,
      options.kind
    );
  } else {
    const { tmdbType, params } = discoverParams({ kind: options.kind, sort: "newest" });
    items = await collectTmdbTitles(
      `catalog-latest:${tmdbType}:${JSON.stringify(params)}`,
      (page) => tmdbFetch<TmdbListPage>(`/discover/${tmdbType}`, { ...params, page }),
      options.kind,
      options.kind
    );
  }
  return paginateTitles(items, options.page, options.pageSize);
}

async function discoverTvRow(options: {
  sort: "popular" | "newest";
  country?: string;
  language?: string;
  drama?: boolean;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const data = await tmdbFetch<{ results: TmdbListItem[] }>("/discover/tv", {
    sort_by: options.sort === "newest" ? "first_air_date.desc" : "popularity.desc",
    include_adult: "false",
    "vote_count.gte": options.sort === "newest" ? 20 : 40,
    "first_air_date.lte": options.sort === "newest" ? today : undefined,
    with_origin_country: options.country,
    with_original_language: options.language,
    with_genres: options.drama ? 18 : undefined,
    without_genres: options.drama ? 16 : undefined,
    page: 1,
  });
  return mapList(data.results, "tv", "tv").slice(0, 18);
}

const TV_CATEGORY_FILTERS = {
  series: {},
  kdrama: { country: "KR", language: "ko", drama: true },
  cdrama: { country: "CN", language: "zh", drama: true },
  jdrama: { country: "JP", language: "ja", drama: true },
} as const;

export type TvCatalogCategory = keyof typeof TV_CATEGORY_FILTERS;

async function discoverTvCatalog(options: {
  sort: "popular" | "newest";
  country?: string;
  language?: string;
  drama?: boolean;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const pages = await Promise.all(
    [1, 2].map((page) =>
      tmdbFetch<{ results: TmdbListItem[] }>("/discover/tv", {
        sort_by: options.sort === "newest" ? "first_air_date.desc" : "popularity.desc",
        include_adult: "false",
        "vote_count.gte": options.sort === "newest" ? 20 : 40,
        "first_air_date.lte": options.sort === "newest" ? today : undefined,
        with_origin_country: options.country,
        with_original_language: options.language,
        with_genres: options.drama ? 18 : undefined,
        without_genres: options.drama ? 16 : undefined,
        page,
      })
    )
  );
  return mapList(
    pages.flatMap((entry) => entry.results),
    "tv",
    "tv"
  );
}

function matchesTvCategory(item: TmdbListItem, category: TvCatalogCategory) {
  if (category === "series") return true;
  const filters = TV_CATEGORY_FILTERS[category];
  const countries = item.origin_country || [];
  const language = item.original_language || "";
  const genres = item.genre_ids || [];
  if (filters.country && !countries.includes(filters.country)) return false;
  if (filters.language && language !== filters.language) return false;
  if (filters.drama && (!genres.includes(18) || genres.includes(16))) return false;
  return true;
}

export async function getLatestTrendingTv(category: TvCatalogCategory = "series") {
  const pages = await Promise.all(
    [1, 2, 3].map((page) => tmdbFetch<{ results: TmdbListItem[] }>("/trending/tv/day", { page }))
  );
  const seen = new Set<number>();
  const matched: TmdbListItem[] = [];
  for (const item of pages.flatMap((entry) => entry.results)) {
    if (seen.has(item.id) || !matchesTvCategory(item, category)) continue;
    seen.add(item.id);
    matched.push(item);
  }

  if (matched.length < 10 && category !== "series") {
    const filters = TV_CATEGORY_FILTERS[category];
    const fallback = await discoverTvCatalog({ sort: "popular", ...filters });
    for (const item of fallback) {
      if (matched.length >= 10) break;
      if (seen.has(Number(item.id))) continue;
      seen.add(Number(item.id));
      matched.push({
        id: Number(item.id),
        name: item.title,
        overview: item.description,
        poster_path: item.posterPath,
        backdrop_path: item.backdropPath,
        vote_average: item.rating,
        first_air_date: item.airDate,
        origin_country: item.country ? [item.country] : [],
      });
    }
  }

  return mapList(matched, "tv", "tv").slice(0, 10);
}

export async function getTvCategoryLists(category: TvCatalogCategory) {
  const filters = TV_CATEGORY_FILTERS[category];
  const [latest, popular, trending] = await Promise.all([
    discoverTvCatalog({ sort: "newest", ...filters }),
    discoverTvCatalog({ sort: "popular", ...filters }),
    getLatestTrendingTv(category),
  ]);
  return { latest, popular, trending };
}

export async function getTvBrowseRows() {
  const [latestSeries, popularSeries, latestKDrama, popularKDrama, latestCDrama, popularCDrama, latestJDrama, popularJDrama] =
    await Promise.all([
      discoverTvRow({ sort: "newest" }),
      discoverTvRow({ sort: "popular" }),
      discoverTvRow({ sort: "newest", country: "KR", language: "ko", drama: true }),
      discoverTvRow({ sort: "popular", country: "KR", language: "ko", drama: true }),
      discoverTvRow({ sort: "newest", country: "CN", language: "zh", drama: true }),
      discoverTvRow({ sort: "popular", country: "CN", language: "zh", drama: true }),
      discoverTvRow({ sort: "newest", country: "JP", language: "ja", drama: true }),
      discoverTvRow({ sort: "popular", country: "JP", language: "ja", drama: true }),
    ]);

  return {
    latestSeries,
    popularSeries,
    latestKDrama,
    popularKDrama,
    latestCDrama,
    popularCDrama,
    latestJDrama,
    popularJDrama,
  };
}

export async function getRandomTmdbTitle(kind: "movie" | "tv") {
  const page = Math.floor(Math.random() * 5) + 1;
  const data = await tmdbFetch<{ results: TmdbListItem[] }>(`/discover/${kind}`, {
    sort_by: "popularity.desc",
    include_adult: "false",
    page,
    "vote_count.gte": 50,
  });
  const items = mapList(data.results, kind, kind);
  if (items.length === 0) return null;
  return items[Math.floor(Math.random() * items.length)];
}

async function certificationFor(tmdbType: TmdbType, id: string) {
  try {
    if (tmdbType === "movie") {
      const data = await tmdbFetch<{
        results: { iso_3166_1: string; release_dates: { certification: string }[] }[];
      }>(`/movie/${id}/release_dates`);
      const us = data.results.find((entry) => entry.iso_3166_1 === "US");
      return us?.release_dates.find((entry) => entry.certification)?.certification || "NR";
    }
    const data = await tmdbFetch<{ results: { iso_3166_1: string; rating: string }[] }>(
      `/tv/${id}/content_ratings`
    );
    return data.results.find((entry) => entry.iso_3166_1 === "US")?.rating || "TV";
  } catch {
    return tmdbType === "movie" ? "NR" : "TV";
  }
}

export async function getTitleDetails(tmdbType: TmdbType, id: string): Promise<MediaItem | null> {
  try {
    const data = await tmdbFetch<{
      id: number;
      title?: string;
      name?: string;
      tagline?: string;
      overview?: string;
      poster_path?: string | null;
      backdrop_path?: string | null;
      vote_average?: number;
      release_date?: string;
      first_air_date?: string;
      runtime?: number;
      episode_run_time?: number[];
      number_of_seasons?: number;
      number_of_episodes?: number;
      origin_country?: string[];
      original_language?: string;
      genres?: { id: number; name: string }[];
      credits?: { cast?: { name: string; character?: string; profile_path?: string | null }[] };
      videos?: { results?: TmdbVideo[] };
      recommendations?: { results?: TmdbListItem[] };
      seasons?: {
        id: number;
        name: string;
        season_number: number;
        episode_count: number;
        poster_path?: string | null;
      }[];
    }>(`/${tmdbType}/${id}`, {
      append_to_response: "credits,videos,recommendations",
    });

    const title = data.title || data.name;
    if (!title) return null;

    const genres = (data.genres || []).map((genre) => genre.name);
    const trailer = pickTrailer(data.videos?.results);
    const castMembers: CastMember[] = (data.credits?.cast || []).slice(0, 16).map((person) => ({
      name: person.name,
      role: person.character || "Cast",
      profilePath: person.profile_path,
    }));

    let seasons: SeasonItem[] | undefined;
    if (tmdbType === "tv") {
      const seasonMetas = (data.seasons || []).filter((season) => season.season_number > 0);
      seasons = await Promise.all(
        seasonMetas.slice(0, 8).map(async (season) => {
          try {
            const detail = await tmdbFetch<{
              episodes?: {
                id: number;
                name: string;
                episode_number: number;
                season_number: number;
                overview?: string;
                still_path?: string | null;
                air_date?: string;
                runtime?: number | null;
              }[];
            }>(`/tv/${id}/season/${season.season_number}`);
            const episodes: EpisodeItem[] = (detail.episodes || []).map((episode) => ({
              id: episode.id,
              name: episode.name,
              episodeNumber: episode.episode_number,
              seasonNumber: episode.season_number,
              overview: episode.overview || "",
              stillPath: episode.still_path,
              airDate: episode.air_date,
              runtime: episode.runtime,
            }));
            return {
              id: season.id,
              name: season.name,
              seasonNumber: season.season_number,
              episodeCount: season.episode_count,
              posterPath: season.poster_path,
              episodes,
            };
          } catch {
            return {
              id: season.id,
              name: season.name,
              seasonNumber: season.season_number,
              episodeCount: season.episode_count,
              posterPath: season.poster_path,
            };
          }
        })
      );
    }

    const kind = kindFrom(
      tmdbType,
      (data.genres || []).map((genre) => genre.id),
      data.original_language,
      genres
    );

    return {
      id: String(data.id),
      mediaKey: mediaKey(tmdbType, data.id),
      tmdbType,
      title,
      tagline: data.tagline,
      kind,
      year: yearFrom(data.release_date || data.first_air_date),
      rating: Number((data.vote_average || 0).toFixed(1)),
      ageRating: await certificationFor(tmdbType, id),
      runtime: formatRuntime(data.runtime || data.episode_run_time?.[0]),
      episodeLabel: data.number_of_episodes ? `${data.number_of_episodes} episodes` : undefined,
      airDate: data.release_date || data.first_air_date,
      country: data.origin_country?.[0] || "",
      genres,
      description: data.overview || "No overview is available for this title.",
      cast: castMembers.map((person) => person.name),
      castMembers,
      posterPath: data.poster_path,
      backdropPath: data.backdrop_path,
      trailerKey: trailer?.key || null,
      trailerName: trailer?.name || null,
      seasons,
      recommendations: mapList(data.recommendations?.results || [], tmdbType).slice(0, 12),
    };
  } catch {
    return null;
  }
}

export async function getTitlesByKeys(keys: string[]) {
  const unique = [...new Set(keys)];
  const items = await Promise.all(
    unique.map(async (key) => {
      const match = /^(movie|tv):(\d+)$/.exec(key);
      if (!match) return null;
      return getTitleDetails(match[1] as TmdbType, match[2]);
    })
  );
  return items.filter((item): item is MediaItem => Boolean(item));
}

export async function getYoutubeTrailer(tmdbType: TmdbType, id: string) {
  const data = await tmdbFetch<{ results?: TmdbVideo[] }>(`/${tmdbType}/${id}/videos`);
  return pickTrailer(data.results);
}

export async function getLatestTrailer() {
  const trending = await getTrending("day");
  for (const item of trending.slice(0, 10)) {
    try {
      const trailer = await getYoutubeTrailer(item.tmdbType, item.id);
      if (trailer?.key) {
        return { ...item, trailerKey: trailer.key, trailerName: trailer.name };
      }
    } catch {
      // Try the next trending title.
    }
  }
  return trending[0] ? { ...trending[0], trailerKey: null, trailerName: null } : null;
}

