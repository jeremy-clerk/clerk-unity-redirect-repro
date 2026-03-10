# Clerk Unity Redirect Reproduction

Minimal reproduction of a Clerk `<SignIn>` bug where the component enters an infinite render loop after SSO (e.g. Google sign-in) when `forceRedirectUrl` is set. Instead of redirecting to the callback page, the user is bounced back to the sign-in page endlessly — even though `isSignedIn` is `true`.

## The scenario

A Unity game client opens a system browser to a Clerk-hosted sign-in page. After sign-in, the callback page grabs a JWT via `getToken()` and deep-links it back to Unity via a custom URI scheme (`myapp://auth?token=...`).

## The bug

After completing sign-in (including Google SSO), the `<SignIn>` component redirects back to the sign-in page with `sign_in_force_redirect_url` and `redirect_url` as query params in the URL hash — but never actually navigates to the callback URL. The component re-renders hundreds of times with `isSignedIn: true`.

## Workaround

The auth page detects `isSignedIn === true` and manually calls `router.replace("/auth/callback")` to break the loop. See `src/app/auth/[[...auth]]/page.tsx`.

## Setup

```bash
pnpm install
cp env.example .env.local
```

Add your Clerk keys to `.env.local`:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

## Running

```bash
pnpm dev
```

## Steps to reproduce

1. Open `http://localhost:3000/unity-client.html` (simulates Unity opening a browser)
2. Click "Open Sign-In"
3. Sign in with Google (or any SSO provider)
4. Observe the sign-in page looping instead of redirecting to `/auth/callback`

## What to check

- **Browser console** — `[auth page]` logs show render count and `isSignedIn` state
- **URL bar** — the hash fragment contains `sign_in_force_redirect_url` and `redirect_url` but the component never acts on them
- **Network tab** — filter by document requests to see the redirect chain

## Project structure

```
src/
  proxy.ts                        # Clerk middleware — public routes for / and /auth(.*)
  app/
    layout.tsx                    # ClerkProvider wrapper
    page.tsx                      # Landing page with links
    auth/
      [[...auth]]/page.tsx        # <SignIn> + workaround for the loop bug
      callback/page.tsx           # Calls getToken(), renders JWT and deep link
public/
  unity-client.html               # Unity client simulator
```
