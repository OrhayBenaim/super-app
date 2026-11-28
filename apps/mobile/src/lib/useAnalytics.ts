import { useSegments } from "expo-router";
import { useEffect, useRef } from "react";
import { screen as trackScreen, screenName, syncIdentity } from "@/lib/analytics";

/** Root layout hook: a $screen event per route, and the PostHog identity following the better-auth session. */
export function useAnalytics(user: { id: string; email: string } | null) {
  const screen = screenName(useSegments());
  useEffect(() => void trackScreen(screen), [screen]);
  const previous = useRef<string | null>(null);
  const id = user?.id ?? null;
  const email = user?.email ?? null;
  useEffect(() => {
    syncIdentity(previous.current, id && email ? { id, email } : null);
    previous.current = id;
  }, [id, email]);
}
