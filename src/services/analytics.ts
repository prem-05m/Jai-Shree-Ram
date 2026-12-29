export type AnalyticsEventType =
  | 'page_view'
  | 'god_click'
  | 'song_play'
  | 'settings_open'
  | 'app_click'
  | 'contact_click';

export type DeviceKind = 'mobile' | 'tablet' | 'desktop';

export interface AnalyticsEvent {
  id: string;
  type: AnalyticsEventType;
  label: string;
  path?: string;
  meta?: Record<string, string>;
  device: DeviceKind;
  timestamp: number;
}

export interface RankedItem {
  name: string;
  count: number;
}

export interface DailyPoint {
  dateKey: string;
  shortLabel: string;
  views: number;
  plays: number;
}

export interface AnalyticsSummary {
  totalEvents: number;
  pageViews: number;
  uniqueDays: number;
  songPlays: number;
  godClicks: number;
  settingsOpens: number;
  appClicks: number;
  contactClicks: number;
  topGods: RankedItem[];
  topSongs: RankedItem[];
  topPages: RankedItem[];
  topApps: RankedItem[];
  devices: Record<DeviceKind, number>;
  daily: DailyPoint[];
  recent: AnalyticsEvent[];
}

const STORAGE_KEY = 'jsr_analytics_events_v1';
const MAX_LOCAL_EVENTS = 1000;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const GA_MEASUREMENT_ID =
  (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || '';

export const ANALYTICS_ENDPOINT =
  (import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined)?.trim() || '';

let gaLoaded = false;

export function initExternalAnalytics(): void {
  if (!GA_MEASUREMENT_ID || gaLoaded || typeof window === 'undefined') return;
  gaLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
    GA_MEASUREMENT_ID
  )}`;
  document.head.appendChild(script);
}

function detectDevice(): DeviceKind {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function readStoredEvents(): AnalyticsEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredEvents(events: AnalyticsEvent[]): void {
  try {
    const trimmed =
      events.length > MAX_LOCAL_EVENTS
        ? events.slice(events.length - MAX_LOCAL_EVENTS)
        : events;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore quota errors
  }
}

export function trackEvent(
  type: AnalyticsEventType,
  label: string,
  meta?: Record<string, string>
): void {
  if (typeof window === 'undefined') return;
  const path = window.location.pathname;
  if (path.startsWith('/admin') && type === 'page_view') return;

  const event: AnalyticsEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    label,
    path,
    meta,
    device: detectDevice(),
    timestamp: Date.now(),
  };

  // 1. Local storage (instant /admin metrics)
  const events = readStoredEvents();
  events.push(event);
  writeStoredEvents(events);

  // 2. Google Analytics 4 (when VITE_GA_MEASUREMENT_ID is set)
  if (GA_MEASUREMENT_ID && typeof window.gtag === 'function') {
    window.gtag('event', type, {
      event_label: label,
      page_path: path,
      ...meta,
    });
  }

  // 3. Optional remote REST endpoint (e.g. Firebase Realtime DB / custom API)
  if (ANALYTICS_ENDPOINT) {
    try {
      fetch(ANALYTICS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore network failure
    }
  }
}

function rankCounts(items: string[], limit = 6): RankedItem[] {
  const map = new Map<string, number>();
  for (const name of items) {
    if (!name) continue;
    map.set(name, (map.get(name) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function dateKeyOf(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(d.getDate()).padStart(2, '0')}`;
}

export function computeSummary(events: AnalyticsEvent[]): AnalyticsSummary {
  const days = new Set<string>();
  const godNames: string[] = [];
  const songNames: string[] = [];
  const pagePaths: string[] = [];
  const appNames: string[] = [];
  const devices: Record<DeviceKind, number> = {
    mobile: 0,
    tablet: 0,
    desktop: 0,
  };

  let pageViews = 0;
  let songPlays = 0;
  let godClicks = 0;
  let settingsOpens = 0;
  let appClicks = 0;
  let contactClicks = 0;

  for (const ev of events) {
    days.add(dateKeyOf(ev.timestamp));
    if (ev.device in devices) devices[ev.device] += 1;

    switch (ev.type) {
      case 'page_view':
        pageViews += 1;
        pagePaths.push(ev.label || ev.path || '/');
        break;
      case 'god_click':
        godClicks += 1;
        godNames.push(ev.label);
        break;
      case 'song_play':
        songPlays += 1;
        songNames.push(ev.label);
        break;
      case 'settings_open':
        settingsOpens += 1;
        break;
      case 'app_click':
        appClicks += 1;
        appNames.push(ev.label);
        break;
      case 'contact_click':
        contactClicks += 1;
        break;
    }
  }

  // Build last 7 days series
  const dailyMap = new Map<string, DailyPoint>();
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = dateKeyOf(d.getTime());
    const shortLabel = d.toLocaleDateString(undefined, {
      weekday: 'short',
    });
    dailyMap.set(key, { dateKey: key, shortLabel, views: 0, plays: 0 });
  }

  for (const ev of events) {
    const pt = dailyMap.get(dateKeyOf(ev.timestamp));
    if (!pt) continue;
    if (ev.type === 'page_view') pt.views += 1;
    if (ev.type === 'song_play') pt.plays += 1;
  }

  return {
    totalEvents: events.length,
    pageViews,
    uniqueDays: days.size,
    songPlays,
    godClicks,
    settingsOpens,
    appClicks,
    contactClicks,
    topGods: rankCounts(godNames),
    topSongs: rankCounts(songNames),
    topPages: rankCounts(pagePaths),
    topApps: rankCounts(appNames),
    devices,
    daily: Array.from(dailyMap.values()),
    recent: [...events].sort((a, b) => b.timestamp - a.timestamp).slice(0, 30),
  };
}

export function getLocalAnalyticsSummary(): AnalyticsSummary {
  return computeSummary(readStoredEvents());
}

export async function fetchAnalyticsSummary(): Promise<{
  summary: AnalyticsSummary;
  source: 'remote' | 'local';
}> {
  if (ANALYTICS_ENDPOINT) {
    try {
      const res = await fetch(ANALYTICS_ENDPOINT, { cache: 'no-store' });
      if (res.ok) {
        const raw = await res.json();
        // Support Firebase Realtime DB object maps or plain arrays
        const list: AnalyticsEvent[] = Array.isArray(raw)
          ? raw
          : raw && typeof raw === 'object'
            ? (Object.values(raw) as AnalyticsEvent[])
            : [];
        const valid = list.filter(
          (item) => item && typeof item.type === 'string' && typeof item.timestamp === 'number'
        );
        return { summary: computeSummary(valid), source: 'remote' };
      }
    } catch {
      // fall back to local events
    }
  }
  return { summary: getLocalAnalyticsSummary(), source: 'local' };
}

export function clearLocalAnalytics(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function exportAnalyticsCsv(): void {
  const events = readStoredEvents();
  const header = ['timestamp', 'date', 'type', 'label', 'path', 'device'];
  const rows = events.map((ev) => [
    String(ev.timestamp),
    new Date(ev.timestamp).toISOString(),
    ev.type,
    `"${(ev.label || '').replace(/"/g, '""')}"`,
    `"${(ev.path || '').replace(/"/g, '""')}"`,
    ev.device,
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jaishreeram-analytics-${dateKeyOf(Date.now())}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
