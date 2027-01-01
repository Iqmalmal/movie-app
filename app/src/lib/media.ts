export type MediaKind = "movie" | "tv" | "anime";
export type TmdbType = "movie" | "tv";
export type MediaSource = "movie" | "tv" | "anime";

export interface CastMember {
  name: string;
  role: string;
  profilePath?: string | null;
}

export interface EpisodeItem {
  id: number;
  name: string;
  episodeNumber: number;
  seasonNumber: number;
  overview: string;
  stillPath?: string | null;
  airDate?: string;
  runtime?: number | null;
}

export interface SeasonItem {
  id: number;
  name: string;
  seasonNumber: number;
  episodeCount: number;
  posterPath?: string | null;
  episodes?: EpisodeItem[];
}

export interface MediaItem {
  id: string;
  mediaKey: string;
  tmdbType: TmdbType;
  title: string;
  tagline?: string;
  kind: MediaKind;
  year: number;
  rating: number;
  ageRating: string;
  runtime?: string;
  episodeLabel?: string;
  airDate?: string;
  country: string;
  genres: string[];
  description: string;
  cast: string[];
  castMembers?: CastMember[];
  posterPath?: string | null;
  backdropPath?: string | null;
  trailerKey?: string | null;
  trailerName?: string | null;
  seasons?: SeasonItem[];
  recommendations?: MediaItem[];
}

export interface GenreCard {
  id: string;
  name: string;
  href: string;
}

export function mediaKey(source: MediaSource, id: string | number) {
  return `${source}:${id}`;
}

export function uniqueMediaItems<T extends { mediaKey: string }>(items: T[]) {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const item of items) {
    if (seen.has(item.mediaKey)) continue;
    seen.add(item.mediaKey);
    unique.push(item);
  }
  return unique;
}

export function parseMediaKey(value: string): { source: MediaSource; id: string } | null {
  const match = /^(movie|tv|anime):(\d+)$/.exec(value);
  if (!match) return null;
  return { source: match[1] as MediaSource, id: match[2] };
}

export function getMediaHref(item: Pick<MediaItem, "id" | "tmdbType" | "kind">): string {
  if (item.kind === "anime") return `/anime/${item.id}/`;
  return item.tmdbType === "tv" ? `/tv/${item.id}/` : `/movie/${item.id}/`;
}

export function getWatchHref(
  item: Pick<MediaItem, "id" | "tmdbType" | "kind">,
  season = 1,
  episode = 1
): string {
  const safeSeason = Math.max(1, Math.floor(season) || 1);
  const safeEpisode = Math.max(1, Math.floor(episode) || 1);
  if (item.kind === "anime") return `/anime/${item.id}/${safeEpisode}/`;
  if (item.tmdbType === "tv") return `/tv/${item.id}/${safeSeason}/${safeEpisode}/`;
  return `/movie/${item.id}/watch/`;
}

export function tmdbImage(path: string | null | undefined, size: "w342" | "w500" | "w780" | "w1280" | "original" = "w500") {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export const MOVIE_GENRES = [
  "All",
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Music",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Thriller",
  "War",
  "Western",
];

export const TV_GENRES = [
  "All",
  "Action & Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Kids",
  "Mystery",
  "Reality",
  "Sci-Fi & Fantasy",
  "War & Politics",
  "Western",
];

export const ANIME_GENRES = [
  "All",
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mecha",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
];

export const YEARS = ["any year", "2026", "2025", "2024", "2020s", "2010s", "2000s", "1990s & older"];
export const COUNTRIES = ["anywhere", "United States", "United Kingdom", "Japan", "South Korea", "China", "Thailand", "Indonesia", "Malaysia", "Germany"];
export const TV_COUNTRIES = ["anywhere", "United States", "United Kingdom", "Japan", "South Korea", "China", "Malaysia", "Germany"];
export const SORTS = [
  { value: "popular", label: "most popular first" },
  { value: "rating", label: "highest rated first" },
  { value: "newest", label: "newest first" },
];
