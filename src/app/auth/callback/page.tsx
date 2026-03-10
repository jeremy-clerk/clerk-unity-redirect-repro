"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";

// Simulated Unity deep link scheme
const UNITY_SCHEME = "myapp://auth";

export default function AuthCallbackPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    console.log("[callback] Render", {
      isLoaded,
      isSignedIn,
      fullUrl: window.location.href,
      timestamp: new Date().toISOString(),
    });

    if (!isLoaded) return;

    if (!isSignedIn) {
      console.warn(
        "[callback] Not signed in — this is the bug! User landed on callback without a session.",
      );
      setError(
        "Not signed in. The session was not established before redirecting here.",
      );
      return;
    }

    // Attempt to get a JWT
    const fetchToken = async () => {
      setAttempts((prev) => prev + 1);
      try {
        const jwt = await getToken();
        console.log(
          "[callback] getToken() result:",
          jwt ? `${jwt.slice(0, 20)}...` : "null",
        );

        if (jwt) {
          setToken(jwt);
        } else {
          setError("getToken() returned null despite being signed in");
        }
      } catch (err) {
        console.error("[callback] getToken() error:", err);
        setError(String(err));
      }
    };

    fetchToken();
  }, [isLoaded, isSignedIn, getToken]);

  const deepLink = token ? `${UNITY_SCHEME}?token=${token}` : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
        <h1 className="mb-4 text-xl font-bold">Auth Callback</h1>

        {/* Status */}
        <div className="mb-4 space-y-2 rounded bg-gray-100 p-4 font-mono text-xs">
          <p>
            isLoaded:{" "}
            <span className={isLoaded ? "text-green-600" : "text-red-600"}>
              {String(isLoaded)}
            </span>
          </p>
          <p>
            isSignedIn:{" "}
            <span className={isSignedIn ? "text-green-600" : "text-red-600"}>
              {String(isSignedIn)}
            </span>
          </p>
          <p>getToken() attempts: {attempts}</p>
          <p>Token: {token ? `${token.slice(0, 40)}...` : "null"}</p>
          <p>
            Current URL:{" "}
            {typeof window !== "undefined" ? window.location.href : "SSR"}
          </p>
        </div>

        {/* Error state — this is the bug */}
        {error && (
          <div className="mb-4 rounded bg-red-100 p-4 text-sm text-red-800">
            <p className="font-bold">Bug detected:</p>
            <p>{error}</p>
            <p className="mt-2 text-xs">
              This means the user was redirected to /auth/callback before the
              Clerk session was established. Check the browser console and
              network tab for the redirect chain.
            </p>
          </div>
        )}

        {/* Success state */}
        {token && (
          <div className="space-y-3">
            <div className="rounded bg-green-100 p-4 text-sm text-green-800">
              <p className="font-bold">Success — token acquired</p>
            </div>

            <div className="rounded bg-blue-50 p-3">
              <p className="mb-1 text-xs font-semibold text-blue-700">
                Deep link (what Unity would receive):
              </p>
              <a
                href={deepLink as string}
                className="block break-all text-xs text-blue-600 underline"
              >
                {deepLink?.slice(0, 80)}...
              </a>
            </div>

            <div className="rounded bg-gray-50 p-3">
              <p className="mb-1 text-xs font-semibold text-gray-600">
                Full JWT:
              </p>
              <textarea
                readOnly
                value={token}
                className="h-24 w-full rounded border bg-white p-2 font-mono text-xs"
              />
            </div>
          </div>
        )}

        {/* Loading */}
        {!isLoaded && <p className="text-sm text-gray-500">Loading Clerk...</p>}
      </div>
    </div>
  );
}
