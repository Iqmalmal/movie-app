"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Subtitles,
  Settings,
  Bookmark,
  History,
  PartyPopper,
  Copy,
  Check,
  Trash2,
  Star,
} from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { CATALOG, getMediaHref } from "@/data/catalog";
import { CinematicArt } from "./ArtworkCard";

export function Overlays() {
  const {
    activeModal,
    closeModal,
    toast,
    watchlist,
    history,
    toggleWatchlist,
    notify,
    muted,
    toggleMuted,
    openAuth,
    login,
    register,
    user,
    logout,
    lastWatchedTitle,
  } = useAppState();

  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(14);
  const [quality, setQuality] = useState<"4K" | "1080p" | "720p">("4K");
  const [captions, setCaptions] = useState(true);
  const [showQualityMenu, setShowQualityMenu] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeModal.type !== "none") closeModal();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activeModal.type, closeModal]);

  useEffect(() => {
    if (activeModal.type !== "player" || !playing) return;
    const t = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : +(p + 0.35).toFixed(2)));
    }, 300);
    return () => clearInterval(t);
  }, [activeModal.type, playing]);

  useEffect(() => {
    if (activeModal.type === "player") {
      setPlaying(true);
      setProgress(activeModal.mode === "trailer" ? 4 : 18);
    }
  }, [activeModal]);

  const formatTime = (pct: number, totalMin = 159) => {
    const sec = Math.floor((pct / 100) * totalMin * 60);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <>
      {/* Video Player / Trailer Modal */}
      {activeModal.type === "player" && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-0 md:p-6 backdrop-blur-md"
          onClick={closeModal}
        >
          <div
            className="animate-modal-in relative flex h-full w-full max-w-[1120px] flex-col justify-between overflow-hidden bg-[#0a0a0a] md:aspect-video md:h-auto md:rounded-[14px] md:border md:border-white/15 md:shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Backdrop stage */}
            <div className="absolute inset-0">
              <CinematicArt
                palette={activeModal.item.palette}
                motif={activeModal.item.motif}
                variant="hero"
                className={`h-full w-full ${playing ? "animate-kenburns" : ""}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/70" />
            </div>

            {/* Top bar */}
            <div className="relative z-10 flex items-center justify-between px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#e50914]">
                  {activeModal.mode === "trailer" ? "Official Preview" : "Now Streaming · Placeholder Player"}
                </p>
                <h3 className="text-[18px] font-semibold text-white">
                  {activeModal.item.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close player"
                onClick={closeModal}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Center Play/Pause overlay */}
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause" : "Play"}
              className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-black/55 text-white border border-white/20 backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
            >
              {playing ? (
                <Pause className="h-8 w-8 fill-white" />
              ) : (
                <Play className="h-8 w-8 fill-white translate-x-0.5" />
              )}
            </button>

            {/* Bottom Controls */}
            <div className="relative z-10 space-y-3 px-5 pb-5 pt-4">
              {captions && (
                <div className="text-center">
                  <span className="inline-block rounded bg-black/70 px-3 py-1 text-[13px] md:text-[15px] font-medium text-white">
                    {activeModal.item.tagline ||
                      "Simulated playback preview — real video files are not hosted."}
                  </span>
                </div>
              )}

              {/* Scrub bar */}
              <div className="flex items-center gap-3">
                <span className="w-12 text-[12px] tabular-nums text-white/80">
                  {formatTime(progress, activeModal.mode === "trailer" ? 2.5 : 159)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.1}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  aria-label="Seek timeline"
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#e50914]"
                />
                <span className="w-12 text-right text-[12px] tabular-nums text-white/60">
                  {activeModal.mode === "trailer" ? "2:30" : "2:39:00"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pause" : "Play"}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15 cursor-pointer"
                  >
                    {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMuted}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15 cursor-pointer"
                  >
                    {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </button>
                  <span className="hidden sm:inline text-[12px] text-[#b3b3b3] ml-1">
                    {activeModal.item.ageRating} · {quality}
                  </span>
                </div>

                <div className="relative flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCaptions((c) => !c)}
                    aria-label="Toggle subtitles"
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
                      captions ? "bg-white/20 text-white" : "text-white/70 hover:bg-white/15"
                    }`}
                  >
                    <Subtitles className="h-5 w-5" />
                  </button>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowQualityMenu((v) => !v)}
                      aria-label="Quality settings"
                      className="flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold text-white hover:bg-white/15 cursor-pointer"
                    >
                      <Settings className="h-4 w-4" />
                      {quality}
                    </button>
                    {showQualityMenu && (
                      <div className="absolute bottom-11 right-0 w-28 overflow-hidden rounded-[8px] border border-white/15 bg-[#181818] py-1 shadow-xl">
                        {(["4K", "1080p", "720p"] as const).map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => {
                              setQuality(q);
                              setShowQualityMenu(false);
                              notify(`Stream quality set to ${q}`);
                            }}
                            className={`flex w-full items-center justify-between px-3 py-1.5 text-[13px] hover:bg-white/10 cursor-pointer ${
                              quality === q ? "text-[#e50914] font-semibold" : "text-white"
                            }`}
                          >
                            {q}
                            {quality === q && <Check className="h-3.5 w-3.5" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => notify("Fullscreen preview toggled")}
                    aria-label="Fullscreen"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15 cursor-pointer"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal (Login / Sign up) */}
      {activeModal.type === "auth" && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="animate-modal-in w-full max-w-[400px] rounded-[14px] border border-white/[0.12] bg-[#181818] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[20px] font-semibold text-white">
                {activeModal.tab === "login" ? "Welcome back" : "Create account"}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#b3b3b3] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[13px] text-[#8c8c8c]">
              Sync your watchlist, viewing history, and watch parties across devices.
            </p>

            <div className="mt-5 flex rounded-full bg-[#242424] p-1">
              <button
                type="button"
                onClick={() => openAuth("login")}
                className={`flex-1 rounded-full py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                  activeModal.tab === "login" ? "bg-white text-[#0f0f0f]" : "text-[#b3b3b3]"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuth("signup")}
                className={`flex-1 rounded-full py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                  activeModal.tab === "signup" ? "bg-white text-[#0f0f0f]" : "text-[#b3b3b3]"
                }`}
              >
                Sign up
              </button>
            </div>

            <form
              className="mt-5 space-y-3.5"
              onSubmit={async (e) => {
                e.preventDefault();
                setAuthError(null);
                setAuthBusy(true);
                try {
                  if (activeModal.tab === "login") {
                    await login(email, password);
                  } else {
                    await register(email, password, name.trim() || email.split("@")[0]);
                  }
                  setEmail("");
                  setPassword("");
                  setName("");
                } catch (error) {
                  setAuthError(error instanceof Error ? error.message : "Authentication failed");
                } finally {
                  setAuthBusy(false);
                }
              }}
            >
              {activeModal.tab === "signup" && (
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[#b3b3b3]">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="h-11 w-full rounded-[8px] border border-white/[0.12] bg-[#101010] px-3.5 text-[14px] text-white placeholder-[#666] outline-none focus:border-white/40"
                  />
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#b3b3b3]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-[8px] border border-white/[0.12] bg-[#101010] px-3.5 text-[14px] text-white placeholder-[#666] outline-none focus:border-white/40"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#b3b3b3]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-[8px] border border-white/[0.12] bg-[#101010] px-3.5 text-[14px] text-white placeholder-[#666] outline-none focus:border-white/40"
                />
              </div>
              {authError && (
                <p className="text-[13px] text-[#ff6b6b]">{authError}</p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="mt-2 h-11 w-full rounded-full bg-[#e50914] text-[14px] font-semibold text-white transition-colors hover:bg-[#ff2b37] cursor-pointer disabled:cursor-wait disabled:opacity-70"
              >
                {authBusy
                  ? "Please wait…"
                  : activeModal.tab === "login"
                    ? "Sign in"
                    : "Create free account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Library Modal (Watchlist / History / Watch Party) */}
      {activeModal.type === "library" && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="animate-modal-in flex max-h-[82vh] w-full max-w-[540px] flex-col overflow-hidden rounded-[14px] border border-white/[0.12] bg-[#181818] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div className="flex items-center gap-2.5 text-white">
                {activeModal.tab === "watchlist" && <Bookmark className="h-5 w-5 text-[#e50914]" />}
                {activeModal.tab === "history" && <History className="h-5 w-5 text-[#e50914]" />}
                {activeModal.tab === "party" && <PartyPopper className="h-5 w-5 text-[#e50914]" />}
                <div>
                  <h3 className="text-[18px] font-semibold capitalize">
                    {activeModal.tab === "party" ? "Watch Party" : activeModal.tab}
                  </h3>
                  {user && activeModal.tab === "history" && lastWatchedTitle && (
                    <p className="text-[12px] text-[#8c8c8c]">Last watch: {lastWatchedTitle}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#b3b3b3] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              {user && (
                <div className="mb-4 flex items-center justify-between rounded-[10px] border border-white/[0.08] bg-[#212121] px-3 py-2">
                  <p className="truncate text-[13px] text-[#b3b3b3]">
                    Signed in as <span className="text-white">{user.name}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      void logout();
                      closeModal();
                    }}
                    className="text-[12px] font-semibold text-white hover:underline cursor-pointer"
                  >
                    Log out
                  </button>
                </div>
              )}
              {activeModal.tab === "party" ? (
                <div className="space-y-4">
                  <p className="text-[14px] leading-relaxed text-[#b3b3b3]">
                    Share a room code to sync playback and reactions with friends on any device.
                  </p>
                  <div className="flex items-center gap-2 rounded-[10px] border border-white/[0.12] bg-[#101010] px-4 py-3">
                    <span className="flex-1 font-mono text-[16px] font-semibold tracking-wider text-white">
                      CINO-7429-LIVE
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedCode(true);
                        notify("Room code copied");
                        setTimeout(() => setCopiedCode(false), 1800);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0f0f0f] cursor-pointer"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedCode ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              ) : (
                (() => {
                  const ids = activeModal.tab === "watchlist" ? watchlist : history;
                  const items = ids
                    .map((id) => CATALOG.find((m) => m.id === id))
                    .filter((m): m is (typeof CATALOG)[number] => Boolean(m));

                  if (items.length === 0) {
                    return (
                      <div className="py-10 text-center text-[14px] text-[#8c8c8c]">
                        {activeModal.tab === "watchlist"
                          ? "Your watchlist is empty. Open any title and click Add to List."
                          : "No viewing history yet. Hit Play on any title to start tracking."}
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-2.5">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-[10px] border border-white/[0.06] bg-[#212121] p-2.5"
                        >
                          <Link prefetch={false}
                            href={getMediaHref(item)}
                            onClick={closeModal}
                            className="h-14 w-24 shrink-0 overflow-hidden rounded-[6px]"
                          >
                            <CinematicArt palette={item.palette} motif={item.motif} className="h-full w-full" />
                          </Link>
                          <Link prefetch={false}
                            href={getMediaHref(item)}
                            onClick={closeModal}
                            className="min-w-0 flex-1"
                          >
                            <p className="truncate text-[14px] font-semibold text-white">
                              {item.title}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#8c8c8c]">
                              <Star className="h-3 w-3 fill-[#f2f2f2] text-[#f2f2f2]" />
                              <span className="text-[#f2f2f2]">{item.rating.toFixed(1)}</span>
                              <span>·</span>
                              <span>{item.year}</span>
                            </p>
                          </Link>
                          {activeModal.tab === "watchlist" && (
                            <button
                              type="button"
                              aria-label={`Remove ${item.title}`}
                              onClick={() => toggleWatchlist(item.id, item.title)}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[#8c8c8c] hover:bg-white/10 hover:text-white cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-[120] -translate-x-1/2 rounded-full border border-white/15 bg-[#212121]/95 px-4 py-2 text-[13px] font-medium text-white shadow-2xl backdrop-blur-md md:bottom-8">
          {toast}
        </div>
      )}
    </>
  );
}
