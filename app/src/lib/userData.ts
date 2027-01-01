import { AppwriteException, Models } from "appwrite";
import {
  APPWRITE_DATABASE_ID,
  ID,
  Query,
  TABLES,
  account,
  ownerPermissions,
  tablesDB,
} from "./appwrite";

export type VoteValue = "like" | "dislike";

export interface AccountSnapshot {
  watchlist: string[];
  history: string[];
  votes: Record<string, VoteValue>;
  showAds: boolean;
  lastWatchedId: string | null;
  lastWatchedTitle: string | null;
}

interface ProfileRow extends Models.Row {
  userId: string;
  displayName?: string;
  email?: string;
  showAds?: boolean;
  lastWatchedId?: string;
  lastWatchedTitle?: string;
  lastWatchedAt?: string;
}

interface WatchlistRow extends Models.Row {
  userId: string;
  mediaId: string;
  title?: string;
  addedAt: string;
}

interface HistoryRow extends Models.Row {
  userId: string;
  mediaId: string;
  title?: string;
  watchedAt: string;
  progress?: number;
}

interface VoteRow extends Models.Row {
  userId: string;
  mediaId: string;
  vote: VoteValue;
}

function isConflict(error: unknown) {
  return error instanceof AppwriteException && error.code === 409;
}

export async function openAppwriteSessionFromClerk() {
  const response = await fetch("/api/appwrite/session/", { method: "POST" });
  const data = (await response.json()) as {
    tokenId?: string;
    secret?: string;
    userId?: string;
    email?: string;
    name?: string;
    error?: string;
  };
  if (!response.ok || !data.tokenId || !data.secret || !data.userId) {
    throw new Error(data.error || "Could not connect your account to the database");
  }

  try {
    await account.deleteSession({ sessionId: "current" });
  } catch {
    // No existing Appwrite session.
  }

  await account.createSession({ tokenId: data.tokenId, secret: data.secret });
  return {
    $id: data.userId,
    email: data.email || "",
    name: data.name || "",
  };
}

export async function logoutAccount() {
  try {
    await account.deleteSession({ sessionId: "current" });
  } catch {
    // Session may already be gone.
  }
}

export async function ensureProfile(user: { $id: string; email: string; name?: string }) {
  try {
    return await tablesDB.getRow<ProfileRow>({
      databaseId: APPWRITE_DATABASE_ID,
      tableId: TABLES.profiles,
      rowId: user.$id,
    });
  } catch (error) {
    if (!(error instanceof AppwriteException) || error.code !== 404) throw error;
  }

  return tablesDB.createRow<ProfileRow>({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: TABLES.profiles,
    rowId: user.$id,
    data: {
      userId: user.$id,
      displayName: user.name || user.email.split("@")[0],
      email: user.email,
      showAds: true,
    },
    permissions: ownerPermissions(user.$id),
  });
}

async function listUserRows<T extends Models.Row>(tableId: string, userId: string, orderField?: string) {
  const queries = [Query.equal("userId", userId), Query.limit(100)];
  if (orderField) queries.push(Query.orderDesc(orderField));
  const result = await tablesDB.listRows<T>({
    databaseId: APPWRITE_DATABASE_ID,
    tableId,
    queries,
  });
  return result.rows;
}

export async function loadAccountSnapshot(userId: string): Promise<AccountSnapshot> {
  const [profile, watchlistRows, historyRows, voteRows] = await Promise.all([
    tablesDB.getRow<ProfileRow>({
      databaseId: APPWRITE_DATABASE_ID,
      tableId: TABLES.profiles,
      rowId: userId,
    }),
    listUserRows<WatchlistRow>(TABLES.watchlist, userId, "addedAt"),
    listUserRows<HistoryRow>(TABLES.history, userId, "watchedAt"),
    listUserRows<VoteRow>(TABLES.votes, userId),
  ]);

  const votes: Record<string, VoteValue> = {};
  for (const row of voteRows) votes[row.mediaId] = row.vote;

  return {
    watchlist: watchlistRows.map((row) => row.mediaId),
    history: historyRows.map((row) => row.mediaId),
    votes,
    showAds: profile.showAds !== false,
    lastWatchedId: profile.lastWatchedId || historyRows[0]?.mediaId || null,
    lastWatchedTitle: profile.lastWatchedTitle || historyRows[0]?.title || null,
  };
}

export async function setWatchlistItem(
  userId: string,
  mediaId: string,
  title: string | undefined,
  saved: boolean
) {
  const existing = await tablesDB.listRows<WatchlistRow>({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: TABLES.watchlist,
    queries: [Query.equal("userId", userId), Query.equal("mediaId", mediaId), Query.limit(1)],
  });

  if (!saved) {
    if (existing.rows[0]) {
      await tablesDB.deleteRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: TABLES.watchlist,
        rowId: existing.rows[0].$id,
      });
    }
    return;
  }

  if (existing.rows[0]) return;

  try {
    await tablesDB.createRow({
      databaseId: APPWRITE_DATABASE_ID,
      tableId: TABLES.watchlist,
      rowId: ID.unique(),
      data: {
        userId,
        mediaId,
        title: title || "",
        addedAt: new Date().toISOString(),
      },
      permissions: ownerPermissions(userId),
    });
  } catch (error) {
    if (!isConflict(error)) throw error;
  }
}

export async function recordWatchHistory(
  userId: string,
  mediaId: string,
  title?: string,
  progress = 0
) {
  const now = new Date().toISOString();
  const existing = await tablesDB.listRows<HistoryRow>({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: TABLES.history,
    queries: [Query.equal("userId", userId), Query.equal("mediaId", mediaId), Query.limit(1)],
  });

  if (existing.rows[0]) {
    await tablesDB.updateRow({
      databaseId: APPWRITE_DATABASE_ID,
      tableId: TABLES.history,
      rowId: existing.rows[0].$id,
      data: { title: title || existing.rows[0].title || "", watchedAt: now, progress },
    });
  } else {
    try {
      await tablesDB.createRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: TABLES.history,
        rowId: ID.unique(),
        data: {
          userId,
          mediaId,
          title: title || "",
          watchedAt: now,
          progress,
        },
        permissions: ownerPermissions(userId),
      });
    } catch (error) {
      if (!isConflict(error)) throw error;
    }
  }

  await tablesDB.updateRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: TABLES.profiles,
    rowId: userId,
    data: {
      lastWatchedId: mediaId,
      lastWatchedTitle: title || "",
      lastWatchedAt: now,
    },
  });
}

async function syncLastWatched(userId: string) {
  const historyRows = await listUserRows<HistoryRow>(TABLES.history, userId, "watchedAt");
  const latest = historyRows[0];
  await tablesDB.updateRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: TABLES.profiles,
    rowId: userId,
    data: {
      lastWatchedId: latest?.mediaId || "",
      lastWatchedTitle: latest?.title || "",
      lastWatchedAt: latest?.watchedAt || "",
    },
  });
  return latest || null;
}

export async function removeWatchHistory(userId: string, mediaId: string) {
  const existing = await tablesDB.listRows<HistoryRow>({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: TABLES.history,
    queries: [Query.equal("userId", userId), Query.equal("mediaId", mediaId), Query.limit(100)],
  });
  await Promise.all(
    existing.rows.map((row) =>
      tablesDB.deleteRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: TABLES.history,
        rowId: row.$id,
      })
    )
  );
  return syncLastWatched(userId);
}

export async function clearWatchHistory(userId: string, mediaIds?: string[]) {
  const historyRows = await listUserRows<HistoryRow>(TABLES.history, userId, "watchedAt");
  const targets = mediaIds?.length
    ? historyRows.filter((row) => mediaIds.includes(row.mediaId))
    : historyRows;
  await Promise.all(
    targets.map((row) =>
      tablesDB.deleteRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: TABLES.history,
        rowId: row.$id,
      })
    )
  );
  return syncLastWatched(userId);
}

export async function setVoteItem(userId: string, mediaId: string, vote: VoteValue | null) {
  const existing = await tablesDB.listRows<VoteRow>({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: TABLES.votes,
    queries: [Query.equal("userId", userId), Query.equal("mediaId", mediaId), Query.limit(1)],
  });

  if (!vote) {
    if (existing.rows[0]) {
      await tablesDB.deleteRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: TABLES.votes,
        rowId: existing.rows[0].$id,
      });
    }
    return;
  }

  if (existing.rows[0]) {
    await tablesDB.updateRow({
      databaseId: APPWRITE_DATABASE_ID,
      tableId: TABLES.votes,
      rowId: existing.rows[0].$id,
      data: { vote },
    });
    return;
  }

  try {
    await tablesDB.createRow({
      databaseId: APPWRITE_DATABASE_ID,
      tableId: TABLES.votes,
      rowId: ID.unique(),
      data: { userId, mediaId, vote },
      permissions: ownerPermissions(userId),
    });
  } catch (error) {
    if (!isConflict(error)) throw error;
  }
}

export async function setShowAdsPref(userId: string, showAds: boolean) {
  await tablesDB.updateRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: TABLES.profiles,
    rowId: userId,
    data: { showAds },
  });
}

export async function mergeGuestData(
  userId: string,
  guest: {
    watchlist: string[];
    history: string[];
    votes: Record<string, VoteValue>;
    showAds: boolean;
  }
) {
  for (const mediaId of [...guest.watchlist].reverse()) {
    await setWatchlistItem(userId, mediaId, undefined, true);
  }
  for (const mediaId of [...guest.history].reverse()) {
    await recordWatchHistory(userId, mediaId);
  }
  for (const [mediaId, vote] of Object.entries(guest.votes)) {
    await setVoteItem(userId, mediaId, vote);
  }
}
