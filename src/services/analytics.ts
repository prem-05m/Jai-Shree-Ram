export type AnalyticsEventType =
  | 'page_view'
  | 'god_click'
  | 'song_play'
  | 'settings_open'
  | 'app_click'
  | 'contact_click'
  | 'time_ping'
  | 'ad_filled'
  | 'ad_unfilled';

export type DeviceKind = 'mobile' | 'tablet' | 'desktop';

export interface AnalyticsEvent {
  id: string;
  visitorId?: string;
  type: AnalyticsEventType;
  label: string;
  path?: string;
  durationSec?: number;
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

export interface PeriodStats {
  users: number;
  views: number;
  plays: number;
  timeSec: number;
}

export interface AdsStats {
  filled: number;
  unfilled: number;
  fillRate: number;
}

export interface AnalyticsSummary {
  totalEvents: number;
  activeNow: number;
  totalUsers: number;
  pageViews: number;
  uniqueDays: number;
  songPlays: number;
  godClicks: number;
  settingsOpens: number;
  appClicks: number;
  contactClicks: number;
  totalTimeSec: number;
  avgTimeSec: number;
  today: PeriodStats;
  yesterday: PeriodStats;
  thisMonth: PeriodStats;
  prevMonth: PeriodStats;
  ads: AdsStats;
  topGods: RankedItem[];
  topSongs: RankedItem[];
  topPages: RankedItem[];
  topApps: RankedItem[];
  devices: Record<DeviceKind, number>;
  daily: DailyPoint[];
  recent: AnalyticsEvent[];
}

const STORAGE_KEY = 'jsr_analytics_events_v1';
const VISITOR_ID_KEY = 'jsr_visitor_id_v1';
const MAX_LOCAL_EVENTS = 1500;
const ACTIVE_WINDOW_MS = 2 * 60 * 1000; // 2 minutes = real-time active user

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

export function getVisitorId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    let id = localStorage.getItem(VISITOR_ID_KEY);
    if (!id) {
      id = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(VISITOR_ID_KEY, id);
    }
    return id;
  } catch {
    return 'anon';
  }
}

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
  meta?: Record<string, string>,
  durationSec?: number
): void {
  if (typeof window === 'undefined') return;
  const path = window.location.pathname;
  if (path.startsWith('/admin') && (type === 'page_view' || type === 'time_ping')) {
    return;
  }

  const event: AnalyticsEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    visitorId: getVisitorId(),
    type,
    label,
    path,
    durationSec,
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
      value: durationSec,
      ...meta,
    });
  }

  // 3. Optional remote REST endpoint (Firebase Realtime DB / custom API)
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

export function formatDuration(totalSec: number): string {
  const sec = Math.max(0, Math.round(totalSec));
  if (sec < 60) return `${sec}s`;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  return m > 0 && s > 0 ? `${m}m ${s}s` : `${m}m`;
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

function monthKeyOf(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function emptyPeriod(): PeriodStats {
  return { users: 0, views: 0, plays: 0, timeSec: 0 };
}

export function computeSummary(events: AnalyticsEvent[]): AnalyticsSummary {
  const now = Date.now();
  const todayDate = new Date(now);
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setDate(todayDate.getDate() - 1);
  const prevMonthDate = new Date(todayDate.getFullYear(), todayDate.getMonth() - 1, 1);

  const todayKey = dateKeyOf(todayDate.getTime());
  const yesterdayKey = dateKeyOf(yesterdayDate.getTime());
  const thisMonthKey = monthKeyOf(todayDate.getTime());
  const prevMonthKey = monthKeyOf(prevMonthDate.getTime());

  const days = new Set<string>();
  const allUsers = new Set<string>();
  const activeUsers = new Set<string>();
  const todayUsers = new Set<string>();
  const yesterdayUsers = new Set<string>();
  const thisMonthUsers = new Set<string>();
  const prevMonthUsers = new Set<string>();

  const today = emptyPeriod();
  const yesterday = emptyPeriod();
  const thisMonth = emptyPeriod();
  const prevMonth = emptyPeriod();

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
  let totalTimeSec = 0;
  let adFilled = 0;
  let adUnfilled = 0;

  for (const ev of events) {
    const uid = ev.visitorId || 'local';
    const dKey = dateKeyOf(ev.timestamp);
    const mKey = monthKeyOf(ev.timestamp);

    days.add(dKey);
    allUsers.add(uid);
    if (now - ev.timestamp <= ACTIVE_WINDOW_MS) {
      activeUsers.add(uid);
    }

    if (dKey === todayKey) todayUsers.add(uid);
    if (dKey === yesterdayKey) yesterdayUsers.add(uid);
    if (mKey === thisMonthKey) thisMonthUsers.add(uid);
    if (mKey === prevMonthKey) prevMonthUsers.add(uid);

    if (ev.type !== 'time_ping' && ev.device in devices) {
      devices[ev.device] += 1;
    }

    switch (ev.type) {
      case 'page_view':
        pageViews += 1;
        pagePaths.push(ev.label || ev.path || '/');
        if (dKey === todayKey) today.views += 1;
        if (dKey === yesterdayKey) yesterday.views += 1;
        if (mKey === thisMonthKey) thisMonth.views += 1;
        if (mKey === prevMonthKey) prevMonth.views += 1;
        break;
      case 'god_click':
        godClicks += 1;
        godNames.push(ev.label);
        break;
      case 'song_play':
        songPlays += 1;
        songNames.push(ev.label);
        if (dKey === todayKey) today.plays += 1;
        if (dKey === yesterdayKey) yesterday.plays += 1;
        if (mKey === thisMonthKey) thisMonth.plays += 1;
        if (mKey === prevMonthKey) prevMonth.plays += 1;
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
      case 'time_ping': {
        const dur = Math.max(0, Number(ev.durationSec) || 0);
        totalTimeSec += dur;
        if (dKey === todayKey) today.timeSec += dur;
        if (dKey === yesterdayKey) yesterday.timeSec += dur;
        if (mKey === thisMonthKey) thisMonth.timeSec += dur;
        if (mKey === prevMonthKey) prevMonth.timeSec += dur;
        break;
      }
      case 'ad_filled':
        adFilled += 1;
        break;
      case 'ad_unfilled':
        adUnfilled += 1;
        break;
    }
  }

  today.users = todayUsers.size;
  yesterday.users = yesterdayUsers.size;
  thisMonth.users = thisMonthUsers.size;
  prevMonth.users = prevMonthUsers.size;

  const totalAdAttempts = adFilled + adUnfilled;
  const fillRate =
    totalAdAttempts > 0 ? Math.round((adFilled / totalAdAttempts) * 100) : 0;

  // Build last 7 days series
  const dailyMap = new Map<string, DailyPoint>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(todayDate);
    d.setDate(todayDate.getDate() - i);
    const key = dateKeyOf(d.getTime());
    const shortLabel = d.toLocaleDateString(undefined, { weekday: 'short' });
    dailyMap.set(key, { dateKey: key, shortLabel, views: 0, plays: 0 });
  }

  for (const ev of events) {
    const pt = dailyMap.get(dateKeyOf(ev.timestamp));
    if (!pt) continue;
    if (ev.type === 'page_view') pt.views += 1;
    if (ev.type === 'song_play') pt.plays += 1;
  }

  const totalUsers = allUsers.size;
  const avgTimeSec = totalUsers > 0 ? Math.round(totalTimeSec / totalUsers) : 0;

  return {
    totalEvents: events.filter((e) => e.type !== 'time_ping').length,
    activeNow: activeUsers.size,
    totalUsers,
    pageViews,
    uniqueDays: days.size,
    songPlays,
    godClicks,
    settingsOpens,
    appClicks,
    contactClicks,
    totalTimeSec,
    avgTimeSec,
    today,
    yesterday,
    thisMonth,
    prevMonth,
    ads: {
      filled: adFilled,
      unfilled: adUnfilled,
      fillRate,
    },
    topGods: rankCounts(godNames),
    topSongs: rankCounts(songNames),
    topPages: rankCounts(pagePaths),
    topApps: rankCounts(appNames),
    devices,
    daily: Array.from(dailyMap.values()),
    recent: [...events]
      .filter((e) => e.type !== 'time_ping')
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 30),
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
        const list: AnalyticsEvent[] = Array.isArray(raw)
          ? raw
          : raw && typeof raw === 'object'
            ? (Object.values(raw) as AnalyticsEvent[])
            : [];
        const valid = list.filter(
          (item) =>
            item &&
            typeof item.type === 'string' &&
            typeof item.timestamp === 'number'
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
  const header = [
    'timestamp',
    'date',
    'visitorId',
    'type',
    'label',
    'path',
    'durationSec',
    'device',
  ];
  const rows = events.map((ev) => [
    String(ev.timestamp),
    new Date(ev.timestamp).toISOString(),
    ev.visitorId || 'local',
    ev.type,
    `"${(ev.label || '').replace(/"/g, '""')}"`,
    `"${(ev.path || '').replace(/"/g, '""')}"`,
    String(ev.durationSec ?? ''),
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
