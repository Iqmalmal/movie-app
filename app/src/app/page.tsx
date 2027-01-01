import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeBillboard } from "@/components/HomeBillboard";
import { TopTenRow } from "@/components/TopTenRow";
import { ScrollRow } from "@/components/ScrollRow";
import { MediaCard } from "@/components/MediaCard";
import { SetupNotice } from "@/components/SetupNotice";
import { LastWatchRow } from "@/components/LastWatchRow";
import { MOVIE_GENRES } from "@/lib/media";
import {
  getLatestTrailer,
  getNowPlayingMovies,
  getOnTheAirTv,
  getPopularMovies,
  getPopularTv,
  getTopRatedMovies,
  getTrending,
  hasTmdbToken,
} from "@/lib/tmdb";
import { getPopularAnime } from "@/lib/anilist";

export const dynamic = "force-dynamic";

const GENRE_COLORS = ["#3a1d24", "#1d2a3a", "#2a1d3a", "#1d3a2a", "#3a2a1d", "#1d333a"];

function SectionHeading({
  title,
  href,
}: {
  title: string;
  href?: string;
}) {
  return (
    <div
      className="mb-3.5 flex items-center justify-between md:mb-4"
      style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
    >
      {href ? (
        <Link
          prefetch={false}
          href={href}
          className="group inline-flex items-center gap-1 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] transition-colors hover:text-white md:text-[22px]"
        >
          <h2 className="text-[18px] font-semibold leading-tight tracking-[-0.015em] md:text-[22px]">
            {title}
          </h2>
          <ChevronRight className="h-5 w-5 text-[#8c8c8c] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
        </Link>
      ) : (
        <h2 className="text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]">
          {title}
        </h2>
      )}
    </div>
  );
}

export default async function HomePage() {
  if (!hasTmdbToken()) {
    return (
      <div className="min-h-screen bg-[#0f0f0f]">
        <Header />
        <SetupNotice message="Home rows, search, and trailers come from The Movie Database." />
        <Footer />
      </div>
    );
  }

  const [trending, nowPlaying, popularMovies, popularTv, onAir, topRated, anime, latestTrailer] =
    await Promise.all([
      getTrending("week"),
      getNowPlayingMovies(),
      getPopularMovies(),
      getPopularTv(),
      getOnTheAirTv(),
      getTopRatedMovies(),
      getPopularAnime().catch(() => []),
      getLatestTrailer(),
    ]);

  const genres = MOVIE_GENRES.filter((genre) => genre !== "All").slice(0, 10);

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />

      <main className="relative z-[1] pb-[54px] md:pb-16 md:pt-0">
        <h1 className="sr-only">Mal-VHS - Movies, series, anime, and official trailers</h1>

        <HomeBillboard slides={trending.slice(0, 6)} />

        <LastWatchRow scope="home" />

        <div className="layout-container md:pb-[23px] lg:pb-[14px]">
          <section className="mt-6 md:mt-10" style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}>
            <h2 className="mb-3 text-[18px] font-semibold text-[#f2f2f2] md:text-[22px]">Latest trailer</h2>
            {latestTrailer?.trailerKey ? (
              <div className="overflow-hidden rounded-[12px] border border-white/[0.08] bg-black">
                <div className="aspect-video w-full">
                  <iframe
                    title={latestTrailer.trailerName || `${latestTrailer.title} trailer`}
                    src={`https://www.youtube.com/embed/${latestTrailer.trailerKey}`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <p className="px-4 py-3 text-[14px] text-[#b3b3b3]">
                  {latestTrailer.title}
                  {latestTrailer.trailerName ? ` · ${latestTrailer.trailerName}` : ""}
                </p>
              </div>
            ) : (
              <p className="rounded-[12px] border border-white/[0.08] bg-[#181818] px-4 py-8 text-center text-[14px] text-[#8c8c8c]">
                No official trailer is available for the current trending titles.
              </p>
            )}
          </section>

          <TopTenRow items={trending.slice(0, 10)} />

          <div className="mt-8 md:mt-10">
            <SectionHeading title="Trending this week" />
            <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
              {trending.map((item) => (
                <div key={item.mediaKey} className="w-[158px] shrink-0 md:w-[320px]">
                  <MediaCard item={item} layout="adaptive" className="w-full" />
                </div>
              ))}
            </ScrollRow>
          </div>

          <div className="mt-8 md:mt-10">
            <SectionHeading title="Now playing" href="/browse/movie/" />
            <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
              {nowPlaying.map((item) => (
                <div key={item.mediaKey} className="w-[158px] shrink-0 md:w-[320px]">
                  <MediaCard item={item} layout="adaptive" className="w-full" />
                </div>
              ))}
            </ScrollRow>
          </div>

          <div className="mt-8 md:mt-10">
            <SectionHeading title="Popular movies" href="/browse/movie/" />
            <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
              {popularMovies.map((item) => (
                <div key={item.mediaKey} className="w-[158px] shrink-0 md:w-[320px]">
                  <MediaCard item={item} layout="adaptive" className="w-full" />
                </div>
              ))}
            </ScrollRow>
          </div>

          <div className="mt-8 md:mt-10">
            <SectionHeading title="Popular series" href="/browse/tv/" />
            <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
              {popularTv.map((item) => (
                <div key={item.mediaKey} className="w-[158px] shrink-0 md:w-[320px]">
                  <MediaCard item={item} layout="adaptive" metaMode="episode" className="w-full" />
                </div>
              ))}
            </ScrollRow>
          </div>

          <div className="mt-8 md:mt-10">
            <SectionHeading title="On the air" href="/browse/tv/" />
            <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
              {onAir.map((item) => (
                <div key={item.mediaKey} className="w-[158px] shrink-0 md:w-[320px]">
                  <MediaCard item={item} layout="adaptive" className="w-full" />
                </div>
              ))}
            </ScrollRow>
          </div>

          <div className="mt-8 md:mt-10">
            <SectionHeading title="Popular anime" href="/browse/anime/" />
            <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
              {anime.map((item) => (
                <div key={item.mediaKey} className="w-[158px] shrink-0 md:w-[200px]">
                  <MediaCard item={item} layout="portrait" metaMode="anime-type" className="w-full" />
                </div>
              ))}
            </ScrollRow>
          </div>

          <div className="mt-8 md:mt-10">
            <SectionHeading title="Top rated movies" />
            <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
              {topRated.map((item) => (
                <div key={item.mediaKey} className="w-[158px] shrink-0 md:w-[320px]">
                  <MediaCard item={item} layout="adaptive" className="w-full" />
                </div>
              ))}
            </ScrollRow>
          </div>

          <div className="mt-8 md:mt-10">
            <SectionHeading title="Popular genres" href="/browse/movie/" />
            <ScrollRow markScrollRow cluster trackClassName="gap-2.5">
              {genres.map((genre, index) => (
                <div key={genre} className="h-[126px] w-[224px] shrink-0 md:h-[151px] md:w-[268px]">
                  <Link
                    prefetch={false}
                    href={`/browse/movie/?genre=${encodeURIComponent(genre)}`}
                    className="group relative block h-full w-full overflow-hidden rounded-[10px] border border-white/[0.06]"
                    style={{ backgroundColor: GENRE_COLORS[index % GENRE_COLORS.length] }}
                  >
                    <span className="absolute bottom-3 left-3.5 text-[17px] font-semibold text-white drop-shadow">
                      {genre}
                    </span>
                  </Link>
                </div>
              ))}
            </ScrollRow>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
