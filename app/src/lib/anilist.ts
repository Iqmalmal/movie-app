import "server-only";
import { CastMember, EpisodeItem, MediaItem, mediaKey } from "./media";

const ANILIST_URL = "https://graphql.anilist.co";

interface AniListTitle {
  romaji?: string | null;
  english?: string | null;
  native?: string | null;
}

interface AniListMedia {
  id: number;
  title?: AniListTitle;
  description?: string | null;
  coverImage?: { extraLarge?: string | null; large?: string | null };
  bannerImage?: string | null;
  averageScore?: number | null;
  seasonYear?: number | null;
  startDate?: { year?: number | null };
  episodes?: number | null;
  duration?: number | null;
  format?: string | null;
  status?: string | null;
  countryOfOrigin?: string | null;
  genres?: string[] | null;
  isAdult?: boolean | null;
  trailer?: { id?: string | null; site?: string | null } | null;
  characters?: {
    nodes?: { name?: { full?: string | null }; image?: { medium?: string | null } }[];
  };
  recommendations?: {
    nodes?: { mediaRecommendation?: AniListMedia | null }[];
  };
  streamingEpisodes?: { title?: string | null; thumbnail?: string | null }[];
}

const LIST_FIELDS = `
  id
  title { romaji english native }
  description(asHtml: false)
  coverImage { extraLarge large }
  bannerImage
  averageScore
  seasonYear
  startDate { year }
  episodes
  duration
  format
  countryOfOrigin
  genres
  trailer { id site }
`;

async function anilistFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  let response: Response | null = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables }),
      next: { revalidate: 1800 },
    });
    if (response.status !== 429) break;
    await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)));
  }

  if (!response?.ok) {
    throw new Error(`AniList request failed (${response?.status || 0})`);
  }

  const payload = (await response.json()) as { data?: T; errors?: { message: string }[] };
  if (payload.errors?.length) {
    throw new Error(payload.errors[0]?.message || "AniList query failed");
  }
  if (!payload.data) {
    throw new Error("AniList returned no data");
  }
  return payload.data;
}

function titleOf(media: AniListMedia) {
  return media.title?.english || media.title?.romaji || media.title?.native || "Untitled anime";
}

function cleanDescription(value?: string | null) {
  if (!value) return "No overview is available for this title.";
  return value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function mapMedia(media: AniListMedia, detailed = false): MediaItem {
  const year = media.seasonYear || media.startDate?.year || 0;
  const trailerKey = media.trailer?.site === "youtube" ? media.trailer.id || null : null;
  const castMembers: CastMember[] | undefined = detailed
    ? (media.characters?.nodes || []).slice(0, 16).map((character) => ({
        name: character.name?.full || "Unknown",
        role: "Character",
        profilePath: character.image?.medium,
      }))
    : undefined;

  const episodes: EpisodeItem[] | undefined = detailed
    ? (media.streamingEpisodes || []).map((episode, index) => ({
        id: index + 1,
        name: episode.title || `Episode ${index + 1}`,
        episodeNumber: index + 1,
        seasonNumber: 1,
        overview: "",
        stillPath: episode.thumbnail,
      }))
    : undefined;

  return {
    id: String(media.id),
    mediaKey: mediaKey("anime", media.id),
    tmdbType: media.format === "MOVIE" ? "movie" : "tv",
    title: titleOf(media),
    kind: "anime",
    year,
    rating: Number(((media.averageScore || 0) / 10).toFixed(1)),
    ageRating: "NR",
    runtime: media.duration ? `${media.duration}m` : undefined,
    episodeLabel: media.episodes ? `${media.episodes} episodes` : media.format || undefined,
    country: media.countryOfOrigin || "JP",
    genres: media.genres || [],
    description: cleanDescription(media.description),
    cast: castMembers?.map((person) => person.name) || [],
    castMembers,
    posterPath: media.coverImage?.extraLarge || media.coverImage?.large,
    backdropPath: media.bannerImage || null,
    trailerKey,
    trailerName: trailerKey ? `${titleOf(media)} trailer` : null,
    seasons:
      detailed && (episodes?.length || media.episodes)
        ? [
            {
              id: media.id,
              name: "Episodes",
              seasonNumber: 1,
              episodeCount: media.episodes || episodes?.length || 0,
              posterPath: media.coverImage?.large,
              episodes,
            },
          ]
        : undefined,
    recommendations: detailed
      ? (media.recommendations?.nodes || [])
          .map((node) => node.mediaRecommendation)
          .filter((item): item is AniListMedia => Boolean(item))
          .slice(0, 12)
          .map((item) => mapMedia(item))
      : undefined,
  };
}

function sortValue(sort?: string) {
  if (sort === "rating") return "SCORE_DESC";
  if (sort === "newest") return "START_DATE_DESC";
  return "POPULARITY_DESC";
}

function yearFilter(year?: string) {
  if (!year || year === "any year") return {};
  if (year === "2020s") return { startDate_greater: 20191231 };
  if (year === "2010s") return { startDate_greater: 20091231, startDate_lesser: 20200101 };
  if (year === "2000s") return { startDate_greater: 19991231, startDate_lesser: 20100101 };
  if (year === "1990s & older") return { startDate_lesser: 20000101 };
  if (/^\d{4}$/.test(year)) return { seasonYear: Number(year) };
  return {};
}

export async function getPopularAnime() {
  const data = await anilistFetch<{ Page: { media: AniListMedia[] } }>(
    `query {
      Page(page: 1, perPage: 24) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false, countryOfOrigin: JP) {
          ${LIST_FIELDS}
        }
      }
    }`
  );
  return data.Page.media.map((media) => mapMedia(media));
}

const LATEST_ANIME_PAGE_SIZE = 18;
const LATEST_ANIME_MAX_PAGES = 5;
let latestAnimeCache: { expiresAt: number; results: MediaItem[] } | null = null;

async function getRecentlyAiredAnime() {
  if (latestAnimeCache && latestAnimeCache.expiresAt > Date.now()) {
    return latestAnimeCache.results;
  }

  const now = Math.floor(Date.now() / 1000);
  const lookback = now - 60 * 60 * 24 * 60;
  const needed = LATEST_ANIME_PAGE_SIZE * LATEST_ANIME_MAX_PAGES;
  const seen = new Set<number>();
  const results: MediaItem[] = [];

  for (let page = 1; page <= 8 && results.length < needed; page += 1) {
    const data = await anilistFetch<{
      Page: {
        airingSchedules: {
          episode: number;
          media?: AniListMedia | null;
        }[];
        pageInfo?: { hasNextPage?: boolean | null };
      };
    }>(
      `query ($page: Int, $from: Int, $to: Int) {
        Page(page: $page, perPage: 50) {
          pageInfo { hasNextPage }
          airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME_DESC) {
            episode
            media {
              ${LIST_FIELDS}
              isAdult
              status
            }
          }
        }
      }`,
      { page, from: lookback, to: now }
    );

    for (const entry of data.Page.airingSchedules) {
      const media = entry.media;
      if (!media || media.isAdult || media.countryOfOrigin !== "JP" || media.format === "MOVIE") continue;
      if (media.status === "NOT_YET_RELEASED") continue;
      if (seen.has(media.id)) continue;
      seen.add(media.id);
      const item = mapMedia(media);
      item.episodeLabel = `Episode ${entry.episode}`;
      results.push(item);
      if (results.length >= needed) break;
    }

    if (!data.Page.pageInfo?.hasNextPage || data.Page.airingSchedules.length === 0) break;
  }

  latestAnimeCache = { expiresAt: Date.now() + 10 * 60 * 1000, results };
  return results;
}

export async function getLatestAnime() {
  return getLatestAnimePage(1);
}

export async function getLatestAnimePage(page = 1) {
  const safePage = Math.min(LATEST_ANIME_MAX_PAGES, Math.max(1, Math.trunc(page)));
  const results = await getRecentlyAiredAnime();
  const start = (safePage - 1) * LATEST_ANIME_PAGE_SIZE;
  return results.slice(start, start + LATEST_ANIME_PAGE_SIZE);
}

export function currentAnimeSeason(date = new Date()) {
  const month = date.getMonth() + 1;
  const season = month <= 3 ? "WINTER" : month <= 6 ? "SPRING" : month <= 9 ? "SUMMER" : "FALL";
  return { season, seasonYear: date.getFullYear() };
}

export async function getTrendingAnime() {
  const { season, seasonYear } = currentAnimeSeason();
  const data = await anilistFetch<{ Page: { media: AniListMedia[] } }>(
    `query ($season: MediaSeason, $seasonYear: Int) {
      Page(page: 1, perPage: 10) {
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false, countryOfOrigin: JP, season: $season, seasonYear: $seasonYear) {
          ${LIST_FIELDS}
        }
      }
    }`,
    { season, seasonYear }
  );
  return {
    season,
    seasonYear,
    results: data.Page.media.map((media) => mapMedia(media)),
  };
}

export interface AnimeScheduleItem {
  id: string;
  title: string;
  episode: number;
  airingAt: number;
  posterPath?: string | null;
}

export async function getAnimeSchedule() {
  const now = Math.floor(Date.now() / 1000);
  const later = now + 60 * 60 * 24;
  const data = await anilistFetch<{
    Page: {
      airingSchedules: {
        airingAt: number;
        episode: number;
        media?: AniListMedia | null;
      }[];
    };
  }>(
    `query ($from: Int, $to: Int) {
      Page(page: 1, perPage: 18) {
        airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) {
          airingAt
          episode
          media {
            id
            isAdult
            countryOfOrigin
            title { romaji english native }
            coverImage { large }
          }
        }
      }
    }`,
    { from: now, to: later }
  );

  return data.Page.airingSchedules
    .filter((entry) => entry.media && !entry.media.isAdult && entry.media.countryOfOrigin === "JP")
    .map((entry) => ({
      id: String(entry.media!.id),
      title: titleOf(entry.media!),
      episode: entry.episode,
      airingAt: entry.airingAt,
      posterPath: entry.media?.coverImage?.large,
    }));
}

export async function getRandomAnime() {
  const page = Math.floor(Math.random() * 8) + 1;
  const data = await anilistFetch<{ Page: { media: AniListMedia[] } }>(
    `query ($page: Int) {
      Page(page: $page, perPage: 20) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false, countryOfOrigin: JP) {
          ${LIST_FIELDS}
        }
      }
    }`,
    { page }
  );
  const items = data.Page.media.map((media) => mapMedia(media));
  if (items.length === 0) return null;
  return items[Math.floor(Math.random() * items.length)];
}

export async function searchAnime(query: string) {
  if (!query.trim()) return [];
  const data = await anilistFetch<{ Page: { media: AniListMedia[] } }>(
    `query ($search: String) {
      Page(page: 1, perPage: 8) {
        media(type: ANIME, search: $search, isAdult: false, sort: SEARCH_MATCH, countryOfOrigin: JP) {
          ${LIST_FIELDS}
        }
      }
    }`,
    { search: query.trim() }
  );
  return data.Page.media.map((media) => mapMedia(media));
}

function animeDiscoverVariables(options: {
  genre?: string;
  year?: string;
  sort?: string;
  format?: "movie" | "series";
}) {
  return Object.fromEntries(
    Object.entries({
      genre: options.genre && options.genre !== "All" ? options.genre : undefined,
      sort: [options.sort === "newest" ? "START_DATE_DESC" : sortValue(options.sort)],
      format: options.format === "movie" ? "MOVIE" : undefined,
      formatNot: options.format === "series" ? "MOVIE" : undefined,
      ...yearFilter(options.year),
    }).filter(([, value]) => value !== undefined)
  );
}

const ANIME_DISCOVER_QUERY = `query ($page: Int, $perPage: Int, $genre: String, $sort: [MediaSort], $seasonYear: Int, $startDate_greater: FuzzyDateInt, $startDate_lesser: FuzzyDateInt, $format: MediaFormat, $formatNot: MediaFormat) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { total lastPage }
    media(
      type: ANIME
      isAdult: false
      countryOfOrigin: JP
      genre: $genre
      sort: $sort
      seasonYear: $seasonYear
      startDate_greater: $startDate_greater
      startDate_lesser: $startDate_lesser
      format: $format
      format_not: $formatNot
    ) {
      ${LIST_FIELDS}
    }
  }
}`;

async function fetchAnimeDiscoverPage(
  options: {
    genre?: string;
    year?: string;
    sort?: string;
    format?: "movie" | "series";
  },
  page: number,
  perPage: number
) {
  return anilistFetch<{ Page: { pageInfo?: { total?: number | null; lastPage?: number | null }; media: AniListMedia[] } }>(
    ANIME_DISCOVER_QUERY,
    { page, perPage, ...animeDiscoverVariables(options) }
  );
}

export async function discoverAnime(options: {
  genre?: string;
  year?: string;
  sort?: string;
  format?: "movie" | "series";
}) {
  const data = await fetchAnimeDiscoverPage(options, 1, 24);
  return data.Page.media.map((media) => mapMedia(media));
}

const ANILIST_PAGE_SIZE = 50;
const ANILIST_MAX_ENTRIES = 5000;
const animeMovieCountCache = new Map<string, { expires: number; promise: Promise<number> }>();

async function countAnimeMovies(options: {
  genre?: string;
  year?: string;
  sort?: string;
  format?: "movie" | "series";
}) {
  const cacheKey = JSON.stringify(options);
  const cached = animeMovieCountCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.promise;

  const promise = (async () => {
    const maxPages = Math.ceil(ANILIST_MAX_ENTRIES / ANILIST_PAGE_SIZE);
    let low = 1;
    let high = maxPages;
    let lastPage = 0;
    let lastCount = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const data = await fetchAnimeDiscoverPage(options, mid, ANILIST_PAGE_SIZE);
      const count = data.Page.media?.length || 0;
      if (count > 0) {
        lastPage = mid;
        lastCount = count;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    if (lastPage === 0) return 0;
    return Math.min(ANILIST_MAX_ENTRIES, (lastPage - 1) * ANILIST_PAGE_SIZE + lastCount);
  })();

  animeMovieCountCache.set(cacheKey, { expires: Date.now() + 30 * 60 * 1000, promise });
  try {
    return await promise;
  } catch (error) {
    animeMovieCountCache.delete(cacheKey);
    throw error;
  }
}

async function sliceAnimeMovies(
  options: {
    genre?: string;
    year?: string;
    sort?: string;
    format?: "movie" | "series";
  },
  start: number,
  size: number,
  total: number
) {
  const end = Math.min(start + size, total);
  if (start >= end) return [];
  const firstPage = Math.floor(start / ANILIST_PAGE_SIZE) + 1;
  const lastPage = Math.floor((end - 1) / ANILIST_PAGE_SIZE) + 1;
  const pages: AniListMedia[] = [];
  for (let page = firstPage; page <= lastPage; page += 1) {
    const data = await fetchAnimeDiscoverPage(options, page, ANILIST_PAGE_SIZE);
    pages.push(...(data.Page.media || []));
  }
  const offset = start - (firstPage - 1) * ANILIST_PAGE_SIZE;
  return pages.slice(offset, offset + (end - start)).map((media) => mapMedia(media));
}

export async function discoverAnimePage(
  options: {
    genre?: string;
    year?: string;
    sort?: string;
    format?: "movie" | "series";
  },
  page: number,
  pageSize: number
) {
  const size = Math.max(1, Math.floor(pageSize) || 1);
  const total = await countAnimeMovies(options);
  const totalPages = Math.max(1, Math.ceil(total / size) || 1);
  const safePage = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const start = (safePage - 1) * size;
  return {
    results: await sliceAnimeMovies(options, start, size, total),
    total,
    page: safePage,
    pageSize: size,
    totalPages,
  };
}

export async function getAnimeDetails(id: string): Promise<MediaItem | null> {
  try {
    const data = await anilistFetch<{ Media: AniListMedia | null }>(
      `query ($id: Int) {
        Media(id: $id, type: ANIME) {
          ${LIST_FIELDS}
          characters(page: 1, perPage: 16, sort: ROLE) {
            nodes { name { full } image { medium } }
          }
          recommendations(page: 1, perPage: 12, sort: RATING_DESC) {
            nodes {
              mediaRecommendation {
                ${LIST_FIELDS}
              }
            }
          }
          streamingEpisodes { title thumbnail }
        }
      }`,
      { id: Number(id) }
    );
    return data.Media ? mapMedia(data.Media, true) : null;
  } catch {
    return null;
  }
}

export async function getAnimeByKeys(keys: string[]) {
  const ids = [...new Set(keys)]
    .map((key) => /^anime:(\d+)$/.exec(key)?.[1])
    .filter((id): id is string => Boolean(id));
  const items = await Promise.all(ids.map((id) => getAnimeDetails(id)));
  return items.filter((item): item is MediaItem => Boolean(item));
}
