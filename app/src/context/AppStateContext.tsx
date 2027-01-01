"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { AppwriteException, Models } from "appwrite";
import { MediaItem } from "@/lib/media";
import {
  ensureProfile,
  getCurrentUser,
  loadAccountSnapshot,
  loginAccount,
  logoutAccount,
  mergeGuestData,
  recordWatchHistory,
  registerAccount,
  clearWatchHistory,
  removeWatchHistory,
  setShowAdsPref,
  setVoteItem,
  setWatchlistItem,
  VoteValue,
} from "@/lib/userData";

export type OverlayModal =
  | { type: "none" }
  | { type: "player"; item: MediaItem; mode: "play" | "trailer" }
  | { type: "auth"; tab: "login" | "signup" }
  | { type: "library"; tab: "history" | "watchlist" | "party" };

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

interface GuestState {
  watchlist: string[];
  history: string[];
  votes: Record<string, VoteValue>;
  showAds: boolean;
}

interface AppStateContextValue {
  user: AuthUser | null;
  authReady: boolean;
  lastWatchedTitle: string | null;
  watchlist: string[];
  history: string[];
  votes: Record<string, "like" | "dislike">;
  showAds: boolean;
  muted: boolean;
  activeModal: OverlayModal;
  toast: string | null;
  toggleWatchlist: (id: string, title?: string) => void;
  addToHistory: (id: string, title?: string) => void;
  removeFromHistory: (id: string, title?: string) => void;
  clearHistory: (ids?: string[]) => void;
  toggleVote: (id: string, vote: "like" | "dislike") => void;
  setShowAds: (v: boolean) => void;
  toggleMuted: () => void;
  openPlayer: (item: MediaItem, mode?: "play" | "trailer") => void;
  openAuth: (tab?: "login" | "signup") => void;
  openLibrary: (tab: "history" | "watchlist" | "party") => void;
  closeModal: () => void;
  notify: (msg: string) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

const GUEST_KEYS = {
  watchlist: "cino_watchlist",
  history: "cino_history",
  votes: "cino_votes",
  ads: "cino_ads",
} as const;

function readGuestState(): GuestState {
  const fallback: GuestState = { watchlist: [], history: [], votes: {}, showAds: true };
  try {
    const savedWl = localStorage.getItem(GUEST_KEYS.watchlist);
    const savedHist = localStorage.getItem(GUEST_KEYS.history);
    const savedVotes = localStorage.getItem(GUEST_KEYS.votes);
    const savedAds = localStorage.getItem(GUEST_KEYS.ads);
    return {
      watchlist: savedWl ? JSON.parse(savedWl) : [],
      history: savedHist ? JSON.parse(savedHist) : [],
      votes: savedVotes ? JSON.parse(savedVotes) : {},
      showAds: savedAds !== null ? savedAds === "true" : true,
    };
  } catch {
    return fallback;
  }
}

function clearGuestState() {
  try {
    localStorage.removeItem(GUEST_KEYS.watchlist);
    localStorage.removeItem(GUEST_KEYS.history);
    localStorage.removeItem(GUEST_KEYS.votes);
    localStorage.removeItem(GUEST_KEYS.ads);
  } catch {
    // ignore storage errors
  }
}

function writeGuestState(state: GuestState) {
  try {
    localStorage.setItem(GUEST_KEYS.watchlist, JSON.stringify(state.watchlist));
    localStorage.setItem(GUEST_KEYS.history, JSON.stringify(state.history));
    localStorage.setItem(GUEST_KEYS.votes, JSON.stringify(state.votes));
    localStorage.setItem(GUEST_KEYS.ads, String(state.showAds));
  } catch {
    // ignore storage errors
  }
}

function toAuthUser(user: Models.User<Models.Preferences>): AuthUser {
  return {
    id: user.$id,
    email: user.email,
    name: user.name || user.email.split("@")[0],
  };
}

function authErrorMessage(error: unknown, fallback: string) {
  if (error instanceof AppwriteException) return error.message || fallback;
  if (error instanceof Error) return error.message;
  return fallback;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [lastWatchedTitle, setLastWatchedTitle] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [votes, setVotes] = useState<Record<string, "like" | "dislike">>({});
  const [showAds, setShowAdsState] = useState<boolean>(true);
  const [muted, setMuted] = useState<boolean>(true);
  const [activeModal, setActiveModal] = useState<OverlayModal>({ type: "none" });
  const [toast, setToast] = useState<string | null>(null);
  const userRef = useRef<AuthUser | null>(null);
  const guestRef = useRef<GuestState>({ watchlist: [], history: [], votes: {}, showAds: true });

  const applyGuestState = useCallback((guest: GuestState) => {
    guestRef.current = guest;
    setWatchlist(guest.watchlist);
    setHistory(guest.history);
    setVotes(guest.votes);
    setShowAdsState(guest.showAds);
    setLastWatchedTitle(null);
  }, []);

  const applyAccountState = useCallback(async (nextUser: AuthUser) => {
    await ensureProfile({
      $id: nextUser.id,
      email: nextUser.email,
      name: nextUser.name,
    });
    const snapshot = await loadAccountSnapshot(nextUser.id);
    userRef.current = nextUser;
    setUser(nextUser);
    setWatchlist(snapshot.watchlist);
    setHistory(snapshot.history);
    setVotes(snapshot.votes);
    setShowAdsState(snapshot.showAds);
    setLastWatchedTitle(snapshot.lastWatchedTitle);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const boot = async () => {
      const guest = readGuestState();
      guestRef.current = guest;
      const current = await getCurrentUser();
      if (cancelled) return;
      if (current) {
        try {
          await applyAccountState(toAuthUser(current));
        } catch {
          applyGuestState(guest);
        }
      } else {
        applyGuestState(guest);
      }
      if (!cancelled) setAuthReady(true);
    };
    void boot();
    return () => {
      cancelled = true;
    };
  }, [applyAccountState, applyGuestState]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const persistGuest = useCallback((patch: Partial<GuestState>) => {
    const next = { ...guestRef.current, ...patch };
    guestRef.current = next;
    writeGuestState(next);
  }, []);

  const toggleWatchlist = useCallback(
    (id: string, title?: string) => {
      setWatchlist((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [id, ...prev];
        const currentUser = userRef.current;
        if (currentUser) {
          void setWatchlistItem(currentUser.id, id, title, !exists).catch(() => {
            notify("Could not update your watchlist");
          });
        } else {
          persistGuest({ watchlist: next });
        }
        notify(
          exists
            ? `Removed${title ? ` ${title}` : ""} from Watchlist`
            : `Added${title ? ` ${title}` : ""} to Watchlist`
        );
        return next;
      });
    },
    [notify, persistGuest]
  );

  const addToHistory = useCallback(
    (id: string, title?: string) => {
      setHistory((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)].slice(0, 20);
        const currentUser = userRef.current;
        if (currentUser) {
          void recordWatchHistory(currentUser.id, id, title).catch(() => {
            notify("Could not save watch history");
          });
          if (title) setLastWatchedTitle(title);
        } else {
          persistGuest({ history: next });
        }
        return next;
      });
    },
    [notify, persistGuest]
  );

  const removeFromHistory = useCallback(
    (id: string, title?: string) => {
      setHistory((prev) => {
        const next = prev.filter((entry) => entry !== id);
        const currentUser = userRef.current;
        if (currentUser) {
          void removeWatchHistory(currentUser.id, id)
            .then((latest) => {
              setLastWatchedTitle(latest?.title || null);
            })
            .catch(() => {
              notify("Could not update watch history");
            });
        } else {
          persistGuest({ history: next });
        }
        notify(`Removed${title ? ` ${title}` : ""} from Last watch`);
        return next;
      });
    },
    [notify, persistGuest]
  );

  const clearHistory = useCallback(
    (ids?: string[]) => {
      setHistory((prev) => {
        const next = ids?.length ? prev.filter((entry) => !ids.includes(entry)) : [];
        const currentUser = userRef.current;
        if (currentUser) {
          void clearWatchHistory(currentUser.id, ids)
            .then((latest) => {
              setLastWatchedTitle(latest?.title || null);
            })
            .catch(() => {
              notify("Could not clear watch history");
            });
        } else {
          persistGuest({ history: next });
        }
        notify(ids?.length ? "Last watch cleared" : "History cleared");
        return next;
      });
    },
    [notify, persistGuest]
  );

  const toggleVote = useCallback(
    (id: string, vote: "like" | "dislike") => {
      setVotes((prev) => {
        const next = { ...prev };
        if (next[id] === vote) {
          delete next[id];
        } else {
          next[id] = vote;
        }
        const currentUser = userRef.current;
        if (currentUser) {
          void setVoteItem(currentUser.id, id, next[id] ?? null).catch(() => {
            notify("Could not save your rating");
          });
        } else {
          persistGuest({ votes: next });
        }
        return next;
      });
    },
    [notify, persistGuest]
  );

  const setShowAds = useCallback(
    (v: boolean) => {
      setShowAdsState(v);
      const currentUser = userRef.current;
      if (currentUser) {
        void setShowAdsPref(currentUser.id, v).catch(() => {
          notify("Could not save ad preference");
        });
      } else {
        persistGuest({ showAds: v });
      }
      notify(v ? "Ads enabled" : "Ad-free mode enabled");
    },
    [notify, persistGuest]
  );

  const toggleMuted = useCallback(() => {
    setMuted((m) => !m);
  }, []);

  const openPlayer = useCallback(
    (item: MediaItem, mode: "play" | "trailer" = "play") => {
      if (mode === "play" || mode === "trailer") addToHistory(item.mediaKey, item.title);
      setActiveModal({ type: "player", item, mode });
    },
    [addToHistory]
  );

  const openAuth = useCallback((tab: "login" | "signup" = "login") => {
    setActiveModal({ type: "auth", tab });
  }, []);

  const openLibrary = useCallback((tab: "history" | "watchlist" | "party") => {
    setActiveModal({ type: "library", tab });
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal({ type: "none" });
  }, []);

  const finishAuth = useCallback(
    async (nextUser: Models.User<Models.Preferences>, mergeGuest: boolean) => {
      const authUser = toAuthUser(nextUser);
      await ensureProfile(nextUser);
      if (mergeGuest) {
        await mergeGuestData(authUser.id, guestRef.current);
        clearGuestState();
        guestRef.current = { watchlist: [], history: [], votes: {}, showAds: true };
      }
      await applyAccountState(authUser);
    },
    [applyAccountState]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const nextUser = await loginAccount(email, password);
        await finishAuth(nextUser, true);
        notify(`Welcome back, ${nextUser.name || nextUser.email}`);
        closeModal();
      } catch (error) {
        throw new Error(authErrorMessage(error, "Could not sign in"));
      }
    },
    [closeModal, finishAuth, notify]
  );

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      try {
        const nextUser = await registerAccount(email, password, name);
        await finishAuth(nextUser, true);
        notify("Account created");
        closeModal();
      } catch (error) {
        throw new Error(authErrorMessage(error, "Could not create account"));
      }
    },
    [closeModal, finishAuth, notify]
  );

  const logout = useCallback(async () => {
    try {
      await logoutAccount();
    } catch {
      // Session may already be gone.
    }
    userRef.current = null;
    setUser(null);
    applyGuestState(readGuestState());
    notify("Signed out");
  }, [applyGuestState, notify]);

  return (
    <AppStateContext.Provider
      value={{
        user,
        authReady,
        lastWatchedTitle,
        watchlist,
        history,
        votes,
        showAds,
        muted,
        activeModal,
        toast,
        toggleWatchlist,
        addToHistory,
        removeFromHistory,
        clearHistory,
        toggleVote,
        setShowAds,
        toggleMuted,
        openPlayer,
        openAuth,
        openLibrary,
        closeModal,
        notify,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
