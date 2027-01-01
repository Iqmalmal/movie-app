import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4">
      <Suspense>
        <SignUp />
      </Suspense>
    </main>
  );
}
