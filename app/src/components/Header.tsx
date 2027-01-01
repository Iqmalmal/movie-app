"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  User,
  ChevronDown,
  X,
  History,
  Bookmark,
  PartyPopper,
  Megaphone,
  Home,
  Clapperboard,
  Tv,
  Sparkles,
  Star,
  Dices,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { MediaItem, getMediaHref } from "@/lib/media";
import { useAppState } from "@/context/AppStateContext";
import { PosterArt } from "./PosterArt";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/browse/movie/" },
  { label: "Shows", href: "/browse/tv/" },
  { label: "Anime", href: "/browse/anime/" },
];

function randomKindForPath(pathname: string) {
  if (pathname.startsWith("/browse/anime") || pathname.startsWith("/anime/")) return "anime";
  if (pathname.startsWith("/browse/tv") || pathname.startsWith("/tv/")) return "tv";
  if (pathname.startsWith("/browse/movie") || pathname.startsWith("/movie/")) return "movie";
  const kinds = ["movie", "tv", "anime"] as const;
  return kinds[Math.floor(Math.random() * kinds.length)];
}

export function Header() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { showAds, setShowAds, openAuth, openLibrary, user, logout, lastWatchedTitle } = useAppState();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MediaItem[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [randomBusy, setRandomBusy] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
      if ((e.key === "/" || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) && !searchOpen) {
        if (document.activeElement?.tagName !== "INPUT") {
          e.preventDefault();
          setSearchOpen(true);
        }
      }
    };
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(target) &&
        !(menuWrapRef.current && menuWrapRef.current.contains(target))
      ) {
        if (!searchQuery.trim()) setSearchOpen(false);
      }
      if (menuWrapRef.current && !menuWrapRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [searchOpen, searchQuery]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href.replace(/\/$/, ""));
  };

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      setSearchResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/search/?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then(async (response) => {
          const data = await response.json();
          setSearchResults(response.ok ? data.results || [] : []);
        })
        .catch(() => {
          if (!controller.signal.aborted) setSearchResults([]);
        });
    }, 250);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const results = searchResults;

  const pickRandomTitle = async () => {
    if (randomBusy) return;
    setRandomBusy(true);
    try {
      const kind = randomKindForPath(pathname);
      const response = await fetch(`/api/random/?kind=${kind}`);
      const data = await response.json();
      if (!response.ok || !data.result) throw new Error(data.error || "Could not pick a title");
      router.push(getMediaHref(data.result));
    } catch {
      setRandomBusy(false);
    }
  };

  return (
    <>
      {/* Top Header */}
      <header
        className={`absolute inset-x-0 top-0 z-40 h-[56px] md:fixed md:h-[68px] transition-colors duration-300 ${
          pathname.startsWith("/browse") ? "header-browse" : pathname === "/" ? "header-home" : ""
        } ${
          scrolled
            ? "md:bg-[#0f0f0f]/92 md:backdrop-blur-md md:border-b md:border-white/[0.06]"
            : ""
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[88px]"
          style={{
            background:
              "linear-gradient(rgba(15, 15, 15, 0.74) 0%, rgba(15, 15, 15, 0.67) 22%, rgba(15, 15, 15, 0.58) 36%, rgba(15, 15, 15, 0.47) 48%, rgba(15, 15, 15, 0.33) 60%, rgba(15, 15, 15, 0.19) 72%, rgba(15, 15, 15, 0.08) 84%, rgba(15, 15, 15, 0.02) 93%, rgba(15, 15, 15, 0) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="header-solid pointer-events-none absolute inset-0 bg-[#0f0f0f]"
          style={{
            opacity: scrolled ? 0.92 : undefined,
          }}
        />
        <div
          className="relative flex h-full items-center justify-center md:justify-start"
          style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
        >
            <Link prefetch={false}
              href="/"
              className="relative z-10 mr-4 shrink-0 rounded-[4px] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] lg:mr-8"
              aria-label="Mal-VHS home"
            >
              <BrandLogo className="h-8 w-auto lg:h-9" />
            </Link>

            <nav className="hidden md:block" aria-label="Main navigation">
              <div className="relative flex items-center gap-0.5 whitespace-nowrap lg:gap-1">
                <span aria-hidden="true" className="absolute left-0 top-0 h-8 w-[68px] rounded-full bg-white/[0.18]" />
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link prefetch={false}
                      key={item.href}
                      href={item.href}
                      className={`relative z-[1] inline-flex h-8 items-center rounded-full px-2.5 text-[13px] lg:px-3.5 lg:text-[14px] transition-colors duration-200 ${
                        active
                          ? "bg-[#ffffff2f] font-medium text-white backdrop-blur-sm"
                          : "text-[#ffffffc0] hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </nav>

          {/* Right: Search + Account Menu (Desktop) */}
          <div className="ml-auto hidden md:flex items-center gap-2">
            <button
              type="button"
              aria-label="Pick a random title"
              onClick={() => void pickRandomTitle()}
              disabled={randomBusy}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 cursor-pointer disabled:opacity-60"
            >
              <Dices className="h-[19px] w-[19px]" />
            </button>
            {/* Expandable Search matching state-1.png */}
            <div ref={searchWrapRef} className="relative flex items-center">
              {searchOpen ? (
                <div className="animate-slide-down flex h-10 w-[260px] lg:w-[390px] items-center gap-2.5 rounded-full border border-white/25 bg-[#121212]/90 px-3.5 backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.45)]">
                  <Search className="h-4 w-4 shrink-0 text-[#b3b3b3]" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search movies, shows, and anime"
                    aria-label="Search movies, shows, and anime"
                    className="search-field w-full bg-transparent text-[14px] text-white placeholder-[#8c8c8c] outline-none focus:outline-none focus-visible:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Close search"
                    onClick={() => {
                      setSearchQuery("");
                      setSearchOpen(false);
                    }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#b3b3b3] hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  aria-label="Search"
                  aria-expanded={searchOpen}
                  onClick={() => setSearchOpen(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <Search className="h-[19px] w-[19px]" />
                </button>
              )}

              {/* Live Search Results Dropdown */}
              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="animate-slide-down absolute right-0 top-12 z-50 w-[340px] lg:w-[390px] overflow-hidden rounded-[12px] border border-white/15 bg-[#181818]/98 p-2 shadow-[0_18px_48px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                  {results.length === 0 ? (
                    <div className="px-3 py-6 text-center text-[13px] text-[#8c8c8c]">
                      No titles matching &ldquo;{searchQuery}&rdquo;
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      {results.map((item) => (
                        <Link prefetch={false}
                          key={item.mediaKey}
                          href={getMediaHref(item)}
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="flex items-center gap-3 rounded-[8px] p-2 transition-colors hover:bg-white/[0.08]"
                        >
                          <div className="h-12 w-20 shrink-0 overflow-hidden rounded-[6px]">
                            <PosterArt item={item} variant="backdrop" className="h-full w-full" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-semibold text-[#f2f2f2]">
                              {item.title}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#8c8c8c]">
                              <Star className="h-3 w-3 fill-[#f2f2f2] text-[#f2f2f2]" />
                              <span className="text-[#f2f2f2]">{item.rating.toFixed(1)}</span>
                              <span>·</span>
                              <span>{item.year}</span>
                              <span>·</span>
                              <span className="capitalize">{item.kind}</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Account / Login Menu matching state-2.png */}
            <div ref={menuWrapRef} className="relative">
              <button
                type="button"
                aria-label={user ? "Account" : "Login"}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => {
                  setSearchOpen(false);
                  setMenuOpen((o) => !o);
                }}
                className="flex h-10 items-center gap-1 rounded-[8px] pl-1.5 pr-1 text-white transition-colors hover:bg-white/10 cursor-pointer"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.14] border border-white/15 text-[12px] font-semibold">
                  {user ? user.name.slice(0, 1).toUpperCase() : <User className="h-4 w-4" />}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 opacity-80 transition-transform duration-150 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="animate-slide-down absolute right-0 top-12 z-50 w-[238px] overflow-hidden rounded-[12px] border border-white/[0.12] bg-[#1f1f1f]/95 py-2 shadow-[0_18px_48px_rgba(0,0,0,0.75)] backdrop-blur-xl"
                >
                  {user && (
                    <div className="px-4 pb-2 pt-1">
                      <p className="truncate text-[13px] font-semibold text-white">{user.name}</p>
                      <p className="truncate text-[12px] text-[#8c8c8c]">{user.email}</p>
                      {lastWatchedTitle && (
                        <p className="mt-1 truncate text-[12px] text-[#b3b3b3]">
                          Last watch: {lastWatchedTitle}
                        </p>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      openLibrary("history");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-medium text-[#f2f2f2] transition-colors hover:bg-white/[0.08] cursor-pointer"
                  >
                    <History className="h-4 w-4 text-[#b3b3b3]" />
                    History
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      openLibrary("watchlist");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-medium text-[#f2f2f2] transition-colors hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Bookmark className="h-4 w-4 text-[#b3b3b3]" />
                    Watchlist
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      openLibrary("party");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-medium text-[#f2f2f2] transition-colors hover:bg-white/[0.08] cursor-pointer"
                  >
                    <PartyPopper className="h-4 w-4 text-[#b3b3b3]" />
                    Watch Party
                  </button>

                  <div className="my-1.5 h-px bg-white/[0.08]" />

                  <div className="flex items-center justify-between px-4 py-2.5">
                    <span className="flex items-center gap-3 text-[14px] font-medium text-[#f2f2f2]">
                      <Megaphone className="h-4 w-4 text-[#b3b3b3]" />
                      Show ads
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showAds}
                      aria-label="Show ads"
                      onClick={() => setShowAds(!showAds)}
                      className={`relative h-[22px] w-[38px] rounded-full transition-colors cursor-pointer ${
                        showAds ? "bg-[#c9fb00]" : "bg-[#4d4d4d]"
                      }`}
                    >
                      <span
                        className={`absolute left-[3px] top-[3px] h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          showAds ? "translate-x-[16px]" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center gap-2 px-3 pb-1">
                    {user ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          void logout();
                        }}
                        className="flex-1 rounded-full bg-white py-2 text-[13px] font-semibold text-[#0f0f0f] transition-colors hover:bg-[#e6e6e6] cursor-pointer"
                      >
                        Log out
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            openAuth("login");
                          }}
                          className="flex-1 rounded-full bg-white py-2 text-[13px] font-semibold text-[#0f0f0f] transition-colors hover:bg-[#e6e6e6] cursor-pointer"
                        >
                          Login
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            openAuth("signup");
                          }}
                          className="flex-1 rounded-full bg-[#3a3a3a] py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#4d4d4d] cursor-pointer"
                        >
                          Sign up
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Dock matching screenshot-390.png */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:hidden">
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto flex h-[54px] items-center gap-1 rounded-full border border-white/[0.14] bg-[#181818]/85 px-2 shadow-[0_12px_36px_rgba(0,0,0,0.7)] backdrop-blur-xl"
        >
          <Link prefetch={false}
            href="/"
            aria-label="Home"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isActive("/") ? "bg-white/[0.18] text-white" : "text-[#b3b3b3]"
            }`}
          >
            <Home className="h-[19px] w-[19px]" />
          </Link>
          <Link prefetch={false}
            href="/browse/movie/"
            aria-label="Movies"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isActive("/browse/movie") ? "bg-white/[0.18] text-white" : "text-[#b3b3b3]"
            }`}
          >
            <Clapperboard className="h-[19px] w-[19px]" />
          </Link>
          <Link prefetch={false}
            href="/browse/tv/"
            aria-label="Shows"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isActive("/browse/tv") ? "bg-white/[0.18] text-white" : "text-[#b3b3b3]"
            }`}
          >
            <Tv className="h-[19px] w-[19px]" />
          </Link>
          <Link prefetch={false}
            href="/browse/anime/"
            aria-label="Anime"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isActive("/browse/anime") ? "bg-white/[0.18] text-white" : "text-[#b3b3b3]"
            }`}
          >
            <Sparkles className="h-[19px] w-[19px]" />
          </Link>
          <button
            type="button"
            aria-label="Pick a random title"
            onClick={() => void pickRandomTitle()}
            disabled={randomBusy}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#b3b3b3] hover:text-white cursor-pointer disabled:opacity-60"
          >
            <Dices className="h-[19px] w-[19px]" />
          </button>
          <button
            type="button"
            aria-label="Search"
            onClick={() => setSearchOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#b3b3b3] hover:text-white cursor-pointer"
          >
            <Search className="h-[19px] w-[19px]" />
          </button>
          <button
            type="button"
            aria-label="Account"
            onClick={() => (user ? openLibrary("history") : openAuth("login"))}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#b3b3b3] hover:text-white cursor-pointer"
          >
            <User className="h-[19px] w-[19px]" />
          </button>
        </nav>
      </div>

      {/* Mobile full-width search sheet when toggled */}
      {searchOpen && (
        <div className="fixed inset-x-0 top-0 z-50 border-b border-white/15 bg-[#121212]/98 p-4 backdrop-blur-xl md:hidden">
          <div className="flex items-center gap-2 rounded-full border border-white/25 bg-[#1f1f1f] px-3.5 py-2">
            <Search className="h-4 w-4 text-[#b3b3b3]" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies, shows, and anime"
              className="w-full bg-transparent text-[14px] text-white placeholder-[#8c8c8c] outline-none"
            />
            <button
              type="button"
              aria-label="Close search"
              onClick={() => {
                setSearchQuery("");
                setSearchOpen(false);
              }}
              className="text-[#b3b3b3]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {results.length > 0 && (
            <div className="mt-3 flex flex-col gap-1 max-h-[60vh] overflow-y-auto">
              {results.map((item) => (
                <Link prefetch={false}
                  key={item.mediaKey}
                  href={getMediaHref(item)}
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                  className="flex items-center gap-3 rounded-[8px] p-2 hover:bg-white/[0.08]"
                >
                  <div className="h-12 w-20 shrink-0 overflow-hidden rounded-[6px]">
                    <PosterArt item={item} variant="backdrop" className="h-full w-full" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-white">{item.title}</p>
                    <p className="text-[12px] text-[#8c8c8c]">
                      {item.rating.toFixed(1)} · {item.year} · {item.kind}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
