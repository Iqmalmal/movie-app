"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  Bookmark,
  History,
  PartyPopper,
  Copy,
  Check,
  Trash2,
  Star,
} from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { MediaItem, getMediaHref } from "@/lib/media";
import { PosterArt } from "./PosterArt";

export function Overlays() {
  const {
    activeModal,
    closeModal,
    toast,
    watchlist,
    history,
    toggleWatchlist,
    notify,
    openAuth,
    login,
    register,
    user,
    logout,
    lastWatchedTitle,
  } = useAppState();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaItem[]>([]);
  const [playerItem, setPlayerItem] = useState<MediaItem | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeModal.type !== "none") closeModal();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activeModal.type, closeModal]);

  useEffect(() => {
    if (activeModal.type !== "player") {
      setPlayerItem(null);
      return;
    }
    const item = activeModal.item;
    setPlayerItem(item);
    if (item.trailerKey) return;
    const controller = new AbortController();
    fetch(`/api/media/?keys=${encodeURIComponent(item.mediaKey)}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (response.ok && data.results?.[0]) setPlayerItem(data.results[0]);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [activeModal]);

  useEffect(() => {
    if (activeModal.type !== "library" || activeModal.tab === "party") {
      setLibraryItems([]);
      return;
    }
    const ids = activeModal.tab === "watchlist" ? watchlist : history;
    if (ids.length === 0) {
      setLibraryItems([]);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/media/?keys=${encodeURIComponent(ids.join(","))}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          setLibraryItems([]);
          return;
        }
        const byKey = new Map((data.results || []).map((item: MediaItem) => [item.mediaKey, item]));
        setLibraryItems(ids.map((id) => byKey.get(id)).filter((item): item is MediaItem => Boolean(item)));
      })
      .catch(() => setLibraryItems([]));
    return () => controller.abort();
  }, [activeModal, watchlist, history]);

  return (
    <>
      {activeModal.type === "player" && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-0 md:p-6 backdrop-blur-md"
          onClick={closeModal}
        >
          <div
            className="animate-modal-in relative flex h-full w-full max-w-[1120px] flex-col overflow-hidden bg-[#0a0a0a] md:aspect-video md:h-auto md:rounded-[14px] md:border md:border-white/15 md:shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative z-10 flex items-center justify-between px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#c9fb00]">
                  Official YouTube trailer
                </p>
                <h3 className="text-[18px] font-semibold text-white">
                  {playerItem?.title || activeModal.item.title}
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

            <div className="relative min-h-[240px] flex-1 bg-black">
              {playerItem?.trailerKey ? (
                <iframe
                  title={playerItem.trailerName || `${playerItem.title} trailer`}
                  src={`https://www.youtube.com/embed/${playerItem.trailerKey}?autoplay=1`}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full min-h-[280px] items-center justify-center px-6 text-center text-[15px] text-[#b3b3b3]">
                  No official trailer is available for this title.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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
              Save your watchlist, viewing history, and ratings to your Mal-VHS account.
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
                  <label className="mb-1.5 block text-[12px] font-medium text-[#b3b3b3]">Name</label>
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
                <label className="mb-1.5 block text-[12px] font-medium text-[#b3b3b3]">Email</label>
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
                <label className="mb-1.5 block text-[12px] font-medium text-[#b3b3b3]">Password</label>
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
              {authError && <p className="text-[13px] text-[#ff6b6b]">{authError}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="mt-2 h-11 w-full rounded-full bg-[#c9fb00] text-[14px] font-semibold text-[#0f0f0f] transition-colors hover:bg-[#dbff4d] cursor-pointer disabled:cursor-wait disabled:opacity-70"
              >
                {authBusy ? "Please wait…" : activeModal.tab === "login" ? "Sign in" : "Create free account"}
              </button>
            </form>
          </div>
        </div>
      )}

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
                {activeModal.tab === "watchlist" && <Bookmark className="h-5 w-5 text-[#c9fb00]" />}
                {activeModal.tab === "history" && <History className="h-5 w-5 text-[#c9fb00]" />}
                {activeModal.tab === "party" && <PartyPopper className="h-5 w-5 text-[#c9fb00]" />}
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
                    Watch parties are not available yet. Share a title page if you want to watch a trailer together.
                  </p>
                  <div className="flex items-center gap-2 rounded-[10px] border border-white/[0.12] bg-[#101010] px-4 py-3">
                    <span className="flex-1 font-mono text-[16px] font-semibold tracking-wider text-white">
                      MALVHS-TRAILER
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
              ) : libraryItems.length === 0 ? (
                <div className="py-10 text-center text-[14px] text-[#8c8c8c]">
                  {activeModal.tab === "watchlist"
                    ? "Your watchlist is empty. Open any title and click Add to List."
                    : "No viewing history yet. Open a trailer to start tracking."}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {libraryItems.map((item) => (
                    <div
                      key={item.mediaKey}
                      className="flex items-center gap-3 rounded-[10px] border border-white/[0.06] bg-[#212121] p-2.5"
                    >
                      <Link prefetch={false} href={getMediaHref(item)} onClick={closeModal} className="h-14 w-24 shrink-0 overflow-hidden rounded-[6px]">
                        <PosterArt item={item} variant="backdrop" className="h-full w-full" />
                      </Link>
                      <Link prefetch={false} href={getMediaHref(item)} onClick={closeModal} className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold text-white">{item.title}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#8c8c8c]">
                          <Star className="h-3 w-3 fill-[#f2f2f2] text-[#f2f2f2]" />
                          <span className="text-[#f2f2f2]">{item.rating.toFixed(1)}</span>
                          <span>·</span>
                          <span>{item.year || "—"}</span>
                        </p>
                      </Link>
                      {activeModal.tab === "watchlist" && (
                        <button
                          type="button"
                          aria-label={`Remove ${item.title}`}
                          onClick={() => toggleWatchlist(item.mediaKey, item.title)}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#8c8c8c] hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 left-1/2 z-[120] -translate-x-1/2 rounded-full border border-white/15 bg-[#212121]/95 px-4 py-2 text-[13px] font-medium text-white shadow-2xl backdrop-blur-md md:bottom-8">
          {toast}
        </div>
      )}
    </>
  );
}
