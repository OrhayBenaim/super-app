import { beforeEach, describe, expect, it, vi } from "vitest";

const loc = vi.hoisted(() => ({
  getForegroundPermissionsAsync: vi.fn(),
  requestForegroundPermissionsAsync: vi.fn(),
  requestBackgroundPermissionsAsync: vi.fn(),
  getCurrentPositionAsync: vi.fn(),
  Accuracy: { Balanced: 3 },
  PermissionStatus: { UNDETERMINED: "undetermined" },
}));
vi.mock("expo-location", () => loc);
const ui = vi.hoisted(() => ({ Alert: { alert: vi.fn() }, Linking: { openSettings: vi.fn() }, Platform: { OS: "android" } }));
vi.mock("react-native", () => ui);
const store = vi.hoisted(() => new Map<string, string>());
vi.mock("expo-secure-store", () => ({ getItem: (k: string) => store.get(k) ?? null, setItemAsync: async (k: string, v: string) => void store.set(k, v) }));

import { currentFix, foregroundPermission, requestBackgroundPermission } from "@/lib/location";

/** Answers the disclosure: its buttons are [not now, agree]. */
const answer = (agree: boolean) => ui.Alert.alert.mockImplementation((_title, _body, buttons) => buttons[agree ? 1 : 0].onPress());

beforeEach(() => {
  vi.resetAllMocks();
  store.clear();
  ui.Platform.OS = "android";
  answer(true);
});

describe("location disclosure (Google Play)", () => {
  const unanswered = { status: "undetermined", granted: false, canAskAgain: true };

  it("shows before the first prompt, and only a button closes it", async () => {
    loc.getForegroundPermissionsAsync.mockResolvedValue(unanswered);
    loc.requestForegroundPermissionsAsync.mockImplementation(async () => {
      expect(ui.Alert.alert).toHaveBeenCalledTimes(1);
      return { status: "granted", granted: true };
    });
    expect((await foregroundPermission()).granted).toBe(true);
    expect(ui.Alert.alert.mock.calls[0]![3]).toEqual({ cancelable: false });
  });
  it("not now: no system prompt, and it doesn't come back by itself", async () => {
    answer(false);
    loc.getForegroundPermissionsAsync.mockResolvedValue(unanswered);
    expect(await foregroundPermission()).toEqual(unanswered);
    expect(await foregroundPermission()).toEqual(unanswered);
    expect(ui.Alert.alert).toHaveBeenCalledTimes(1);
    expect(loc.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });
  it("not now on Nearby alerts: asks for nothing", async () => {
    answer(false);
    expect(await requestBackgroundPermission()).toBe(false);
    expect(loc.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
    expect(loc.requestBackgroundPermissionsAsync).not.toHaveBeenCalled();
  });
  it("iOS goes straight to its own prompt", async () => {
    ui.Platform.OS = "ios";
    loc.getForegroundPermissionsAsync.mockResolvedValue(unanswered);
    loc.requestForegroundPermissionsAsync.mockResolvedValue({ status: "granted", granted: true });
    expect((await foregroundPermission()).granted).toBe(true);
    expect(ui.Alert.alert).not.toHaveBeenCalled();
  });
});

describe("requestBackgroundPermission", () => {
  it("foreground denied: returns false and never asks for background", async () => {
    loc.requestForegroundPermissionsAsync.mockResolvedValue({ granted: false });
    expect(await requestBackgroundPermission()).toBe(false);
    expect(loc.requestBackgroundPermissionsAsync).not.toHaveBeenCalled();
  });
  it("foreground granted, background denied: false", async () => {
    loc.requestForegroundPermissionsAsync.mockResolvedValue({ granted: true });
    loc.requestBackgroundPermissionsAsync.mockResolvedValue({ granted: false });
    expect(await requestBackgroundPermission()).toBe(false);
  });
  it("both granted: true, foreground asked first", async () => {
    const order: string[] = [];
    loc.requestForegroundPermissionsAsync.mockImplementation(async () => (order.push("fg"), { granted: true }));
    loc.requestBackgroundPermissionsAsync.mockImplementation(async () => (order.push("bg"), { granted: true }));
    expect(await requestBackgroundPermission()).toBe(true);
    expect(order).toEqual(["fg", "bg"]);
  });
  it("propagates native errors (callers must catch)", async () => {
    loc.requestForegroundPermissionsAsync.mockRejectedValue(new Error("native"));
    await expect(requestBackgroundPermission()).rejects.toThrow("native");
  });
});

describe("foregroundPermission", () => {
  it("never answered: asks once, even for concurrent callers", async () => {
    loc.getForegroundPermissionsAsync.mockResolvedValue({ status: "undetermined", granted: false });
    loc.requestForegroundPermissionsAsync.mockResolvedValue({ status: "granted", granted: true });
    const [a, b] = await Promise.all([foregroundPermission(), foregroundPermission()]);
    expect(a.granted && b.granted).toBe(true);
    expect(loc.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
  });
  it("already answered: reads without asking", async () => {
    loc.getForegroundPermissionsAsync.mockResolvedValue({ status: "denied", granted: false, canAskAgain: true });
    expect((await foregroundPermission()).status).toBe("denied");
    expect(loc.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });
});

describe("currentFix", () => {
  it("reports a 95 km/h reading as 95, not 95.00000000004", async () => {
    loc.getForegroundPermissionsAsync.mockResolvedValue({ granted: true });
    loc.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 1, longitude: 2, speed: 26.38888889 } });
    expect((await currentFix())?.speedKmh).toBe(95);
  });
});
