import * as Location from "expo-location";
import * as SecureStore from "expo-secure-store";
import { useCallback, useEffect, useState } from "react";
import { Alert, Linking, Platform } from "react-native";
import { t } from "@/lib/strings";

export type Coords = { lat: number; lng: number };
type State =
  | { status: "checking" | "locating" }
  | { status: "denied"; canAskAgain: boolean }
  | { status: "ready"; coords: Coords }
  | { status: "error"; error: string };

const toCoords = (l: Location.LocationObject): Coords => ({ lat: l.coords.latitude, lng: l.coords.longitude });

/** Set once the User said "not now" to the disclosure: it then shows only when they ask for location themselves. */
const DISCLOSURE_DECLINED_KEY = "locationDisclosureDeclined";

/**
 * Google Play's prominent disclosure, which must come right before every Android location prompt: what is collected, why,
 * and that it goes on with the app closed. True when the User agrees; only a button answers it. iOS has its own prompt text.
 */
function agreesToDisclosure() {
  if (Platform.OS !== "android") return Promise.resolve(true);
  return new Promise<boolean>((resolve) =>
    Alert.alert(
      t("location.disclosure.title"),
      t("location.disclosure.body"),
      [
        { text: t("location.disclosure.decline"), style: "cancel", onPress: () => resolve(false) },
        { text: t("location.disclosure.agree"), onPress: () => resolve(true) },
      ],
      { cancelable: false },
    ),
  );
}

/** The first-time ask: disclosure, then the prompt. `unanswered` comes back when the User says "not now", now or before. */
async function firstPrompt(unanswered: Location.LocationPermissionResponse) {
  if (SecureStore.getItem(DISCLOSURE_DECLINED_KEY)) return unanswered;
  if (await agreesToDisclosure()) return Location.requestForegroundPermissionsAsync();
  await SecureStore.setItemAsync(DISCLOSURE_DECLINED_KEY, "1");
  return unanswered;
}

let pendingPrompt: Promise<Location.LocationPermissionResponse> | undefined;
/** Reads the foreground permission; if it was never answered, asks. Home is the first signed-in screen, so that's where the prompt shows. Concurrent callers share one prompt. */
export async function foregroundPermission() {
  const p = await Location.getForegroundPermissionsAsync();
  if (p.status !== Location.PermissionStatus.UNDETERMINED) return p;
  return (pendingPrompt ??= firstPrompt(p).finally(() => (pendingPrompt = undefined)));
}

/** Foreground location: checks permission on mount (asking the first time), `request()` asks after the disclosure (or opens Settings when the OS won't ask again). */
export function useLocation() {
  const [state, setState] = useState<State>({ status: "checking" });

  const locate = useCallback(async () => {
    try {
      // Last known is instant; then refine with a fresh fix.
      const last = await Location.getLastKnownPositionAsync();
      if (last) setState({ status: "ready", coords: toCoords(last) });
      else setState({ status: "locating" });
      const now = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setState({ status: "ready", coords: toCoords(now) });
    } catch (e) {
      setState((s) => (s.status === "ready" ? s : { status: "error", error: String(e) }));
    }
  }, []);

  const handle = useCallback(
    (p: Location.LocationPermissionResponse) =>
      p.granted ? locate() : setState({ status: "denied", canAskAgain: p.canAskAgain }),
    [locate],
  );

  useEffect(() => {
    foregroundPermission().then(handle, (e) => setState({ status: "error", error: String(e) }));
  }, [handle]);

  const request = useCallback(async () => {
    if (!(await agreesToDisclosure())) return;
    if (state.status === "denied" && !state.canAskAgain) return Linking.openSettings();
    await handle(await Location.requestForegroundPermissionsAsync());
  }, [state, handle]);

  return { ...state, coords: state.status === "ready" ? state.coords : null, request, refresh: locate };
}

const granted = async () => (await Location.getForegroundPermissionsAsync()).granted;

/** The last known position without ever asking: instant but maybe stale; null without foreground permission or a fix. */
export async function lastKnownLocation(): Promise<Coords | null> {
  try {
    if (!(await granted())) return null;
    const last = await Location.getLastKnownPositionAsync();
    return last && toCoords(last);
  } catch {
    return null;
  }
}

// A fresh fix can take this long indoors; past it the caller keeps what it has.
const FIX_TIMEOUT_MS = 10_000;

async function freshFix() {
  if (!(await granted())) return null;
  const late = new Promise<null>((resolve) => setTimeout(() => resolve(null), FIX_TIMEOUT_MS));
  return Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), late]);
}

/** A fresh fix without ever asking; null without foreground permission, on failure, or after FIX_TIMEOUT_MS. */
export async function currentLocation(): Promise<Coords | null> {
  const fix = await currentFix();
  return fix && { lat: fix.lat, lng: fix.lng };
}

/** currentLocation plus the speed in km/h (null when the device reports none). */
export async function currentFix(): Promise<(Coords & { speedKmh: number | null }) | null> {
  try {
    const fix = await freshFix();
    const speed = fix?.coords.speed;
    return fix && { ...toCoords(fix), speedKmh: speed == null || speed < 0 ? null : Math.round(speed * 36) / 10 };
  } catch {
    return null;
  }
}

/** The disclosure, then foreground (Android requires it first), then "Always". */
export async function requestBackgroundPermission() {
  if (!(await agreesToDisclosure())) return false;
  const fg = await Location.requestForegroundPermissionsAsync();
  if (!fg.granted) return false;
  return (await Location.requestBackgroundPermissionsAsync()).granted;
}
