import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4">
      <Suspense>
        <SignIn />
      </Suspense>
    </main>
  );
}
