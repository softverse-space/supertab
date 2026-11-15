/**
 * Measures active time on websites (ADR-0020).
 * Active = a Chrome window has focus, the tab is active and the user is not idle.
 * A tab that plays sound counts also when the user is idle (video, call).
 *
 * The service worker can stop at any time. The open segment is in storage.session,
 * and each event or the heartbeat alarm closes it and starts a new one.
 */
import { loadSettings } from '$lib/storage';
import { IDLE_SECONDS, pruneDays, recordInterval, siteOf, UPDATED_MESSAGE } from '$lib/screenTime';

/** States of chrome.idle as strings (the typings use an enum). */
type IdleState = 'active' | 'idle' | 'locked';

const SEGMENT_KEY = 'screenTimeSegment';
const ALARM = 'screen-time-heartbeat';
const HEARTBEAT_MIN = 1;
/** A longer segment means the worker or the computer slept. Count only one heartbeat. */
const MAX_GAP_MS = 3 * HEARTBEAT_MIN * 60_000;
const PRUNE_KEY = 'screenTimePrunedDay';

interface Segment {
  site: string;
  start: number;
  /** The tab played sound: idle time counts. */
  audible: boolean;
}

/** Measuring runs only when the widget is on the dashboard and "tabs" is granted (URL of the tab). */
async function enabled(): Promise<boolean> {
  const [settings, tabs] = await Promise.all([loadSettings(), chrome.permissions.contains({ permissions: ['tabs'] })]);
  return tabs && settings.items.some((i) => i.kind === 'widget' && i.widget === 'screenTime');
}

/** Site the user looks at now, or undefined. */
async function currentSite(idle: IdleState): Promise<{ site: string; audible: boolean } | undefined> {
  const win = await chrome.windows.getLastFocused().catch(() => undefined);
  // Incognito windows are never measured, also when the user allows the extension there.
  if (!win?.focused || win.incognito || win.state === 'minimized' || win.id === undefined) return undefined;
  const [tab] = await chrome.tabs.query({ active: true, windowId: win.id });
  const site = siteOf(tab?.url);
  if (!tab || tab.incognito || !site) return undefined;
  const audible = tab.audible === true;
  if (idle !== 'active' && !audible) return undefined;
  return { site, audible };
}

async function tick(idleOverride?: IdleState): Promise<void> {
  const now = Date.now();
  const stored = (await chrome.storage.session.get(SEGMENT_KEY))[SEGMENT_KEY] as Segment | undefined;
  const on = await enabled();
  const idle = idleOverride ?? ((await chrome.idle.queryState(IDLE_SECONDS)) as IdleState);
  let wrote = false;

  if (stored) {
    let end = now - stored.start > MAX_GAP_MS ? stored.start + HEARTBEAT_MIN * 60_000 : now;
    // The user stopped IDLE_SECONDS ago. That time does not count, except for a tab with sound.
    if (idle !== 'active' && !stored.audible) end = Math.max(stored.start, end - IDLE_SECONDS * 1000);
    if (on && end > stored.start) {
      await recordInterval(stored.site, stored.start, end);
      wrote = true;
    }
  }

  const current = on ? await currentSite(idle) : undefined;
  const next: Segment | null = current ? { ...current, start: now } : null;
  await chrome.storage.session.set({ [SEGMENT_KEY]: next });

  if (wrote) {
    chrome.runtime.sendMessage({ type: UPDATED_MESSAGE }).catch(() => {
      // No open new tab page.
    });
  }
}

/** Runs ticks one after another: two writes to the same day must not overlap. */
let queue: Promise<void> = Promise.resolve();
function schedule(idle?: IdleState): void {
  queue = queue.then(() => tick(idle)).catch((e: unknown) => console.debug('[screen-time] tick failed:', e));
}

async function pruneOncePerDay(): Promise<void> {
  const today = new Date().toDateString();
  const last = (await chrome.storage.local.get(PRUNE_KEY))[PRUNE_KEY];
  if (last === today) return;
  await pruneDays(new Date());
  await chrome.storage.local.set({ [PRUNE_KEY]: today });
}

export function registerScreenTime(): void {
  chrome.idle.setDetectionInterval(IDLE_SECONDS);
  chrome.alarms.get(ALARM).then((a) => {
    if (!a) void chrome.alarms.create(ALARM, { periodInMinutes: HEARTBEAT_MIN });
  });

  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name !== ALARM) return;
    schedule();
    queue = queue.then(pruneOncePerDay).catch(() => undefined);
  });
  chrome.tabs.onActivated.addListener(() => schedule());
  chrome.tabs.onUpdated.addListener((_id, info, tab) => {
    if (tab.active && (info.url !== undefined || info.audible !== undefined)) schedule();
  });
  chrome.tabs.onRemoved.addListener(() => schedule());
  chrome.windows.onFocusChanged.addListener(() => schedule());
  chrome.idle.onStateChanged.addListener((state) => schedule(state as IdleState));
  chrome.permissions.onAdded.addListener(() => schedule());
  chrome.permissions.onRemoved.addListener(() => schedule());
  chrome.runtime.onStartup.addListener(() => schedule());
}
