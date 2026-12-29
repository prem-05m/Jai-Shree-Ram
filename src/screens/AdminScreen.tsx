import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ADS_CONFIG } from '../config/adsConfig';
import {
  ANALYTICS_ENDPOINT,
  clearLocalAnalytics,
  exportAnalyticsCsv,
  fetchAnalyticsSummary,
  formatDuration,
  GA_MEASUREMENT_ID,
  getLocalAnalyticsSummary,
  type AnalyticsEventType,
  type AnalyticsSummary,
  type RankedItem,
} from '../services/analytics';
import { ArrowBackIcon, ExternalLinkIcon, RefreshIcon } from '../components/Icons';

const ADMIN_PASSCODE =
  (import.meta.env.VITE_ADMIN_PASSCODE as string | undefined)?.trim() ||
  'phynex2026';
const SESSION_KEY = 'jsr_admin_unlocked';

const EVENT_LABELS: Record<AnalyticsEventType, string> = {
  page_view: 'Page View',
  god_click: 'Deity Click',
  song_play: 'Song Play',
  settings_open: 'Settings',
  app_click: 'App Link',
  contact_click: 'Contact',
  time_ping: 'Time Ping',
  ad_filled: 'Ad Filled',
  ad_unfilled: 'Ad Unfilled',
};

const RankedListCard: React.FC<{ title: string; items: RankedItem[] }> = ({
  title,
  items,
}) => {
  const max = items[0]?.count ?? 1;
  return (
    <section className="admin-card">
      <h2 className="admin-card-title">{title}</h2>
      {items.length === 0 ? (
        <p className="admin-empty">No activity recorded yet.</p>
      ) : (
        <div className="admin-rank-list">
          {items.map((item) => (
            <div key={item.name} className="admin-rank-row">
              <div className="admin-rank-head">
                <span className="admin-rank-name">{item.name}</span>
                <span className="admin-rank-count">{item.count}</span>
              </div>
              <div className="admin-rank-track">
                <div
                  className="admin-rank-fill"
                  style={{ width: `${Math.max(6, (item.count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export const AdminScreen: React.FC = () => {
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [summary, setSummary] = useState<AnalyticsSummary>(() =>
    getLocalAnalyticsSummary()
  );
  const [source, setSource] = useState<'remote' | 'local'>('local');
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const result = await fetchAnalyticsSummary();
    setSummary(result.summary);
    setSource(result.source);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    loadData();
    // Auto-refresh every 10 seconds for live dashboard updates
    const interval = window.setInterval(loadData, 10000);
    return () => window.clearInterval(interval);
  }, [unlocked, loadData]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PASSCODE) {
      setUnlocked(true);
      setPinError('');
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore
      }
    } else {
      setPinError('Incorrect passcode. Try again.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPinInput('');
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleClear = () => {
    if (!window.confirm('Clear locally recorded analytics data?')) return;
    clearLocalAnalytics();
    loadData();
  };

  if (!unlocked) {
    return (
      <main className="admin-gate-page">
        <div className="admin-gate-card">
          <div className="admin-gate-badge">PHYNEX ADMIN</div>
          <h1 className="admin-gate-title">Analytics Dashboard</h1>
          <p className="admin-gate-desc">
            Enter your admin passcode to view real-time analytics &amp; ads status
            for <strong>jaishreeram.phynex.in</strong>.
          </p>
          <form onSubmit={handleUnlock} className="admin-gate-form">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter passcode"
              className="admin-gate-input"
              autoFocus
            />
            {pinError && <div className="admin-gate-error">{pinError}</div>}
            <button type="submit" className="admin-btn-primary">
              Unlock Dashboard
            </button>
          </form>
          <button
            type="button"
            className="admin-gate-back"
            onClick={() => navigate('/')}
          >
            ← Back to Website
          </button>
        </div>
      </main>
    );
  }

  const maxDaily = Math.max(
    1,
    ...summary.daily.map((d) => Math.max(d.views, d.plays))
  );
  const totalDevices = Math.max(
    1,
    summary.devices.mobile + summary.devices.tablet + summary.devices.desktop
  );

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div className="admin-header-left">
          <button
            type="button"
            className="legal-back-btn"
            aria-label="Back to home"
            onClick={() => navigate('/')}
          >
            <ArrowBackIcon size={20} color="#ffffff" />
          </button>
          <div>
            <h1 className="admin-title">Analytics Dashboard</h1>
            <p className="admin-subtitle">
              <span className="admin-live-dot" /> Live • Auto-refreshes every 10s •{' '}
              jaishreeram.phynex.in
            </p>
          </div>
        </div>
        <div className="admin-header-actions">
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshIcon size={16} color="#ffd700" />
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={exportAnalyticsCsv}
          >
            Export CSV
          </button>
          <button type="button" className="admin-btn-ghost" onClick={handleLock}>
            Lock
          </button>
        </div>
      </header>

      <div className="admin-container">
        {/* Data source / connection status */}
        <div className={`admin-status-banner ${source === 'remote' ? 'ok' : ''}`}>
          <div>
            <strong>
              {source === 'remote'
                ? 'Live Cloud Analytics Connected'
                : 'Local Browser Mode (Preview)'}
            </strong>
            <p>
              {source === 'remote'
                ? 'Showing real-time aggregated metrics across all visitors.'
                : 'Vercel Web Analytics is active on the site. For global users inside this /admin panel, add VITE_ANALYTICS_ENDPOINT (e.g. Firebase Realtime DB .json URL) in Vercel.'}
            </p>
          </div>
          <div className="admin-status-pills">
            <span className="admin-pill active">Vercel Analytics: Active</span>
            <span className={`admin-pill ${GA_MEASUREMENT_ID ? 'active' : ''}`}>
              GA4: {GA_MEASUREMENT_ID ? 'Connected' : 'Not set'}
            </span>
            <span className={`admin-pill ${ANALYTICS_ENDPOINT ? 'active' : ''}`}>
              Cloud DB: {ANALYTICS_ENDPOINT ? 'Connected' : 'Not set'}
            </span>
          </div>
        </div>

        {/* Period User Breakdown: Active Now / Today / Yesterday / This Month / Prev Month / Total */}
        <section className="admin-kpi-grid" aria-label="User breakdown">
          <div className="admin-kpi-card admin-kpi-live">
            <span className="admin-kpi-label">Active Now (2m)</span>
            <strong className="admin-kpi-value">{summary.activeNow}</strong>
            <span className="admin-kpi-sub">Real-time visitors</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Total Users</span>
            <strong className="admin-kpi-value">{summary.totalUsers}</strong>
            <span className="admin-kpi-sub">{summary.pageViews} views</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Today</span>
            <strong className="admin-kpi-value">{summary.today.users}</strong>
            <span className="admin-kpi-sub">
              {summary.today.views} views • {formatDuration(summary.today.timeSec)}
            </span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Yesterday</span>
            <strong className="admin-kpi-value">{summary.yesterday.users}</strong>
            <span className="admin-kpi-sub">
              {summary.yesterday.views} views •{' '}
              {formatDuration(summary.yesterday.timeSec)}
            </span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">This Month</span>
            <strong className="admin-kpi-value">{summary.thisMonth.users}</strong>
            <span className="admin-kpi-sub">
              {summary.thisMonth.views} views •{' '}
              {formatDuration(summary.thisMonth.timeSec)}
            </span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Previous Month</span>
            <strong className="admin-kpi-value">{summary.prevMonth.users}</strong>
            <span className="admin-kpi-sub">
              {summary.prevMonth.views} views •{' '}
              {formatDuration(summary.prevMonth.timeSec)}
            </span>
          </div>
        </section>

        {/* Time & Engagement KPIs */}
        <section className="admin-kpi-grid" aria-label="Engagement metrics">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Total Time Spent</span>
            <strong className="admin-kpi-value">
              {formatDuration(summary.totalTimeSec)}
            </strong>
            <span className="admin-kpi-sub">All sessions</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Avg Time / User</span>
            <strong className="admin-kpi-value">
              {formatDuration(summary.avgTimeSec)}
            </strong>
            <span className="admin-kpi-sub">Engagement</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Song Plays</span>
            <strong className="admin-kpi-value">{summary.songPlays}</strong>
            <span className="admin-kpi-sub">Today: {summary.today.plays}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Deity Clicks</span>
            <strong className="admin-kpi-value">{summary.godClicks}</strong>
            <span className="admin-kpi-sub">Home selections</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">App Link Clicks</span>
            <strong className="admin-kpi-value">{summary.appClicks}</strong>
            <span className="admin-kpi-sub">Our Other Apps</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Contact Clicks</span>
            <strong className="admin-kpi-value">{summary.contactClicks}</strong>
            <span className="admin-kpi-sub">Email &amp; phynex.in</span>
          </div>
        </section>

        {/* Google AdSense Panel */}
        <section className="admin-card admin-ads-card">
          <div className="admin-card-head">
            <h2 className="admin-card-title">Google AdSense Overview</h2>
            <a
              href="https://adsense.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn-ghost"
            >
              <span>Open AdSense Revenue</span>
              <ExternalLinkIcon size={14} color="#ffd700" />
            </a>
          </div>
          <div className="admin-ads-grid">
            <div className="admin-ads-stat">
              <span className="admin-kpi-label">Publisher ID</span>
              <strong className="admin-ads-mono">{ADS_CONFIG.client}</strong>
            </div>
            <div className="admin-ads-stat">
              <span className="admin-kpi-label">Bottom Banner Slot</span>
              <strong className="admin-ads-mono">
                {ADS_CONFIG.slots.bottomBanner || 'Not configured'}
              </strong>
            </div>
            <div className="admin-ads-stat">
              <span className="admin-kpi-label">Ads Filled</span>
              <strong className="admin-ads-num ok">{summary.ads.filled}</strong>
            </div>
            <div className="admin-ads-stat">
              <span className="admin-kpi-label">Ads Unfilled</span>
              <strong className="admin-ads-num warn">
                {summary.ads.unfilled}
              </strong>
            </div>
            <div className="admin-ads-stat">
              <span className="admin-kpi-label">Fill Rate</span>
              <strong className="admin-ads-num">{summary.ads.fillRate}%</strong>
            </div>
          </div>
          <p className="admin-ads-note">
            Note: Google AdSense revenue (₹ / $) is only available inside the{' '}
            <a
              href="https://adsense.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="legal-link"
            >
              AdSense Reports
            </a>{' '}
            dashboard (Google does not allow exposing earnings directly in browser
            code). Live ads start filling automatically once <strong>phynex.in</strong>{' '}
            changes from <em>Getting ready</em> to <em>Ready</em>.
          </p>
        </section>

        {/* 7-Day Activity Chart */}
        <section className="admin-card">
          <div className="admin-card-head">
            <h2 className="admin-card-title">Last 7 Days Activity</h2>
            <div className="admin-legend">
              <span>
                <i className="admin-dot views" /> Views
              </span>
              <span>
                <i className="admin-dot plays" /> Song Plays
              </span>
            </div>
          </div>
          <div className="admin-chart">
            {summary.daily.map((day) => (
              <div key={day.dateKey} className="admin-chart-col">
                <div className="admin-chart-bars">
                  <div
                    className="admin-bar views"
                    style={{ height: `${(day.views / maxDaily) * 100}%` }}
                    title={`${day.views} views`}
                  />
                  <div
                    className="admin-bar plays"
                    style={{ height: `${(day.plays / maxDaily) * 100}%` }}
                    title={`${day.plays} song plays`}
                  />
                </div>
                <span className="admin-chart-label">{day.shortLabel}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Breakdown Grids */}
        <div className="admin-two-col">
          <RankedListCard title="Top Deities" items={summary.topGods} />
          <RankedListCard title="Top Songs Played" items={summary.topSongs} />
          <RankedListCard title="Top Pages" items={summary.topPages} />
          <RankedListCard title="Recommended App Clicks" items={summary.topApps} />
        </div>

        {/* Devices & External Dashboards */}
        <div className="admin-two-col">
          <section className="admin-card">
            <h2 className="admin-card-title">Device Breakdown</h2>
            <div className="admin-rank-list">
              {(['mobile', 'desktop', 'tablet'] as const).map((kind) => {
                const count = summary.devices[kind];
                const pct = Math.round((count / totalDevices) * 100);
                return (
                  <div key={kind} className="admin-rank-row">
                    <div className="admin-rank-head">
                      <span className="admin-rank-name admin-cap">{kind}</span>
                      <span className="admin-rank-count">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="admin-rank-track">
                      <div
                        className="admin-rank-fill"
                        style={{ width: `${Math.max(count ? 4 : 0, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="admin-card">
            <h2 className="admin-card-title">External Analytics Links</h2>
            <div className="admin-ext-links">
              <a
                href="https://vercel.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="admin-ext-link"
              >
                <span>Vercel Web Analytics</span>
                <ExternalLinkIcon size={16} color="#ffd700" />
              </a>
              <a
                href="https://adsense.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="admin-ext-link"
              >
                <span>Google AdSense Revenue</span>
                <ExternalLinkIcon size={16} color="#ffd700" />
              </a>
              <a
                href="https://analytics.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="admin-ext-link"
              >
                <span>Google Analytics (GA4)</span>
                <ExternalLinkIcon size={16} color="#ffd700" />
              </a>
            </div>
          </section>
        </div>

        {/* Recent Events */}
        <section className="admin-card">
          <div className="admin-card-head">
            <h2 className="admin-card-title">
              Recent Activity ({summary.recent.length})
            </h2>
            <button
              type="button"
              className="admin-btn-danger"
              onClick={handleClear}
            >
              Clear Local Data
            </button>
          </div>
          {summary.recent.length === 0 ? (
            <p className="admin-empty">
              Open the homepage, click a deity, or play a song to see live events
              appear here.
            </p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Event</th>
                    <th>Details</th>
                    <th>Device</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recent.map((ev) => (
                    <tr key={ev.id}>
                      <td className="admin-muted">
                        {new Date(ev.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <span className={`admin-ev-badge ev-${ev.type}`}>
                          {EVENT_LABELS[ev.type] ?? ev.type}
                        </span>
                      </td>
                      <td>{ev.label}</td>
                      <td className="admin-cap admin-muted">{ev.device}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
