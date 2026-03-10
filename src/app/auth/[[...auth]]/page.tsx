"use client";

import { SignIn, useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";

const CALLBACK_URL = "/auth/callback";

function SignInPageInner() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();

  // Workaround: Clerk's <SignIn> doesn't redirect when the user is already
  // signed in after SSO — it loops endlessly. Detect and break the loop.
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      console.warn(
        "[auth page] Already signed in on sign-in page — redirecting to callback",
      );
      router.replace(CALLBACK_URL);
    }
  }, [isLoaded, isSignedIn, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">
        <SignIn
          forceRedirectUrl={CALLBACK_URL}
          appearance={{
            elements: {
              formButtonPrimary:
                "bg-purple-600 hover:bg-purple-700 text-sm normal-case",
            },
            variables: {
              colorPrimary: "#7c3aed",
            },
          }}
        />
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInPageInner />
    </Suspense>
  );
}
