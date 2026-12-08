import { PostHog } from "posthog-react-native";

const key = process.env.EXPO_PUBLIC_POSTHOG_KEY;

// Without a key (dev, tests) there is no client at all, so PostHog can't take the app down; every call is a no-op.
// Session replay stays off.
const posthog = key
  ? new PostHog(key, { host: process.env.EXPO_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com", captureAppLifecycleEvents: true })
  : undefined;

/** Every event the app sends. */
export const Events = {
  tap: "tap",
  listItemAdded: "list_item_added",
  listItemChecked: "list_item_checked",
  compareViewed: "compare_viewed",
  compareStoreSelected: "compare_store_selected",
  geofenceTriggered: "geofence_triggered",
  notificationOpened: "notification_opened",
  itemEditOpened: "item_edit_opened",
  itemDeleted: "item_deleted",
  itemQuantityChanged: "item_quantity_changed",
  listShared: "list_shared",
  listJoined: "list_joined",
  /** `listId` only, never the name. */
  listCreated: "list_created",
  /** `topic` only, never the text. */
  contactSent: "contact_sent",
  /** One per scan: `result` found | named | unknown | denied, `from` list | items | home. Never the Barcode or a name. */
  itemScanned: "item_scanned",
  /** One per search submitted: `from` home | results. Never the query. */
  searchSubmitted: "search_submitted",
} as const;
export type Event = (typeof Events)[keyof typeof Events];

/** Every tracked tap: stable and language-neutral (usually the action's strings key), never user data. Add new ones here. */
export const Taps = {
  authApple: "auth.apple",
  authForgot: "auth.forgot",
  authGoogle: "auth.google",
  authHidePassword: "auth.hidePassword",
  authResetBack: "auth.reset.back",
  authResetResend: "auth.reset.resend",
  authResetSend: "auth.reset.send",
  authResetSubmit: "auth.reset.submit",
  authShowPassword: "auth.showPassword",
  authSignIn: "auth.signIn",
  authSignUp: "auth.signUp",
  authToSignIn: "auth.toSignIn",
  authToSignUp: "auth.toSignUp",
  commonBack: "common.back",
  commonCancel: "common.cancel",
  commonDone: "common.done",
  commonGetStarted: "common.getStarted",
  commonNext: "common.next",
  commonSave: "common.save",
  commonSkip: "common.skip",
  commonUndo: "common.undo",
  compareEmptyWiden: "compare.empty.widen",
  compareLocationAllow: "compare.location.allow",
  compareLocationSettings: "compare.location.settings",
  compareBreakdown: "compare.breakdown",
  compareMissingMatch: "compare.missing.match",
  compareMissingPick: "compare.missing.pick",
  compareNavigate: "compare.navigate",
  compareOrder: "compare.order",
  compareRadiusLabel: "compare.radiusLabel",
  compareStore: "compare.store",
  compareRetryCompare: "compare.retry.compare",
  compareRetryList: "compare.retry.list",
  compareRetryLocation: "compare.retry.location",
  compareSortCoverage: "compare.sort.coverage",
  compareSortDistance: "compare.sort.distance",
  compareSortPrice: "compare.sort.price",
  contactSend: "contact.send",
  contactTopic: "contact.topic",
  /** `topic` is the Topic key picked. */
  contactTopicPick: "contact.topic.pick",
  drawerClose: "drawer.close",
  drawerCompare: "drawer.compare",
  drawerContact: "drawer.contact",
  drawerHome: "drawer.home",
  drawerItems: "drawer.items",
  drawerList: "drawer.list",
  drawerMenu: "drawer.menu",
  drawerPromotions: "drawer.promotions",
  drawerRecent: "drawer.recent",
  drawerSettings: "drawer.settings",
  drawerShare: "drawer.share",
  homeAdd: "home.add",
  homeEmptyWiden: "home.empty.widen",
  homeLocationAllow: "home.location.allow",
  homeLocationRetry: "home.location.retry",
  homeLocationSettings: "home.location.settings",
  homeOpen: "home.open",
  homeProductNavigate: "home.product.navigate",
  homeRetry: "home.retry",
  homeSearchCancel: "home.search.cancel",
  homeSearchRow: "home.search.row",
  homeScan: "home.scan",
  homeSuggestGroup: "home.suggest.group",
  homeSuggestProduct: "home.suggest.product",
  homeSwitch: "home.switch",
  homeType: "home.type",
  homeUpdate: "home.update",
  itemsAdd: "items.add",
  itemsAddCreate: "items.add.create",
  itemsAddDismiss: "items.add.dismiss",
  itemsAddProduct: "items.add.product",
  itemsAddToList: "items.addToList",
  itemsCategory: "items.category",
  itemsCategoryNew: "items.category.new",
  itemsCategoryPick: "items.category.pick",
  itemsDelete: "items.delete",
  itemsEmptyCta: "items.empty.cta",
  itemsGroupPick: "items.group.pick",
  itemsGroupRefine: "items.group.refine",
  itemsProduct: "items.product",
  itemsProductNoMatch: "items.product.noMatch",
  itemsProductPick: "items.product.pick",
  itemsQuantity: "items.quantity",
  itemsRemoveFromList: "items.removeFromList",
  itemsScan: "items.scan",
  itemsScanOpenSettings: "items.scan.openSettings",
  itemsScanAdd: "items.scan.add",
  itemsScanOnList: "items.scan.onList",
  itemsScanNavigate: "items.scan.navigate",
  listCheapest: "list.cheapest",
  listCheck: "list.check",
  listItem: "list.item",
  listPutBack: "list.putBack",
  listQuantity: "list.quantity",
  listRecent: "list.recent",
  listSwitch: "list.switch",
  listToItems: "list.toItems",
  listToList: "list.toList",
  listsPick: "lists.pick",
  listsNew: "lists.new",
  listsCreate: "lists.create",
  promotionsChain: "promotions.chain",
  promotionsChainClose: "promotions.chain.close",
  promotionsChainPick: "promotions.chain.pick",
  promotionsClearFilter: "promotions.clearFilter",
  promotionsEmptyRadius: "promotions.empty.radius",
  promotionsLocationAllow: "promotions.location.allow",
  promotionsOpen: "promotions.open",
  promotionsLocationRetry: "promotions.location.retry",
  promotionsNavigate: "promotions.navigate",
  promotionsLocationSettings: "promotions.location.settings",
  promotionsRetry: "promotions.retry",
  promotionsType: "promotions.type",
  quantityCancel: "quantity.cancel",
  quantityLess: "quantity.less",
  quantityMore: "quantity.more",
  quantitySave: "quantity.save",
  settingsDeleteAccount: "settings.deleteAccount",
  settingsNearby: "settings.nearby",
  settingsOpenSettings: "settings.openSettings",
  settingsSignOut: "settings.signOut",
  shareCopy: "share.copy",
  shareJoinButton: "share.join.button",
  shareJoin: "share.join",
  shareLeave: "share.leave",
  shareJoined: "share.joined",
  shareJoinedLeave: "share.joined.leave",
  shareJoinedEmptyJoin: "share.joined.empty.join",
  shareRemoveMember: "share.removeMember",
  shareRename: "share.rename",
  shareRenameSave: "share.rename.save",
  shareSend: "share.send",
  shareTitle: "share.title",
  tabCompare: "tab.compare",
  tabHome: "tab.home",
  tabList: "tab.list",
  tabPromotions: "tab.promotions",
} as const;
export type TapName = (typeof Taps)[keyof typeof Taps];

/** Every analytics call in the app goes through this module; nothing else imports posthog-react-native. */
export const screen = (name: string) => posthog?.screen(name);
export const flush = async () => posthog?.flush();

/** Never pass names, emails or free text: events carry no personal data (the email lives only on the person, see syncIdentity). */
export const track = (event: Event, properties?: Record<string, string | number | boolean>) => posthog?.capture(event, properties);

/** `Tap` sends this for every press; a raw Pressable or Switch calls it itself. */
export const trackTap = (name: TapName, properties?: Record<string, string | boolean>) => track(Events.tap, { name, ...properties });

/** identify() merges the anonymous pre-sign-in events into the user and sets their email person property; reset() starts a new anonymous id. */
export function syncIdentity(previousId: string | null, user: { id: string; email: string } | null) {
  if ((user?.id ?? null) === previousId) return;
  if (previousId) posthog?.reset();
  if (user) posthog?.identify(user.id, { $set: { email: user.email } });
}

/** Route pattern, not the URL: "/join/[code]" keeps invite codes and ids out of PostHog. */
export const screenName = (segments: string[]) => "/" + segments.filter((s) => !s.startsWith("(")).join("/");
