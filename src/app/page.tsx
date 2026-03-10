import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="max-w-md space-y-4 text-center">
        <h1 className="text-2xl font-bold">Unity Clerk Redirect Repro</h1>
        <p className="text-sm text-gray-600">
          Reproduction for the double sign-in redirect issue when a Unity client
          opens a system browser for Clerk authentication.
        </p>

        <div className="space-y-2">
          <Link
            href="/auth"
            className="block rounded bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
          >
            Go to Sign In
          </Link>
          <Link
            href="/auth/callback"
            className="block rounded bg-gray-200 px-4 py-2 text-gray-800 hover:bg-gray-300"
          >
            Go to Callback (directly)
          </Link>
          <a
            href="/unity-client.html"
            className="block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Open Unity Client Simulator
          </a>
        </div>
      </div>
    </div>
  );
}
