import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import {
  createAppwriteSessionToken,
  ensureAppwriteUser,
  hasAppwriteApiKey,
} from "@/lib/appwriteAdmin";

export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  if (!hasAppwriteApiKey()) {
    return NextResponse.json({ error: "APPWRITE_API_KEY is not set" }, { status: 503 });
  }

  try {
    const clerkUser = await currentUser();
    const email = clerkUser?.primaryEmailAddress?.emailAddress || clerkUser?.emailAddresses[0]?.emailAddress || "";
    const name =
      clerkUser?.fullName ||
      clerkUser?.username ||
      clerkUser?.firstName ||
      email.split("@")[0] ||
      "Mal-VHS user";
    const appwriteUser = await ensureAppwriteUser({
      clerkUserId: userId,
      email,
      name,
    });
    const token = await createAppwriteSessionToken(appwriteUser.$id);
    return NextResponse.json({
      tokenId: token.tokenId,
      secret: token.secret,
      userId: appwriteUser.$id,
      email: appwriteUser.email || email,
      name: appwriteUser.name || name,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not open the Appwrite session";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
