import "server-only";
import { createHash } from "crypto";
import { AppwriteException, Client, Users } from "node-appwrite";
import { APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID } from "./appwrite";

function apiKey() {
  const value = process.env.APPWRITE_API_KEY;
  if (!value) {
    throw new Error("APPWRITE_API_KEY is not set");
  }
  return value;
}

export function hasAppwriteApiKey() {
  return Boolean(process.env.APPWRITE_API_KEY);
}

export function appwriteUserIdFromClerk(clerkUserId: string) {
  if (/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/.test(clerkUserId)) return clerkUserId;
  return `c${createHash("sha256").update(clerkUserId).digest("hex").slice(0, 35)}`;
}

function adminUsers() {
  const client = new Client().setEndpoint(APPWRITE_ENDPOINT).setProject(APPWRITE_PROJECT_ID).setKey(apiKey());
  return new Users(client);
}

export async function ensureAppwriteUser(options: {
  clerkUserId: string;
  email: string;
  name: string;
}) {
  const users = adminUsers();
  const userId = appwriteUserIdFromClerk(options.clerkUserId);

  try {
    const existing = await users.get({ userId });
    if (options.email && existing.email !== options.email) {
      await users.updateEmail({ userId, email: options.email });
    }
    if (options.name && existing.name !== options.name) {
      await users.updateName({ userId, name: options.name });
    }
    return existing;
  } catch (error) {
    if (!(error instanceof AppwriteException) || error.code !== 404) throw error;
  }

  return users.create({
    userId,
    email: options.email || undefined,
    name: options.name,
  });
}

export async function createAppwriteSessionToken(userId: string) {
  const token = await adminUsers().createToken({ userId, length: 32, expire: 900 });
  return { tokenId: token.$id, secret: token.secret, userId: token.userId };
}
