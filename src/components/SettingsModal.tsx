import React, { useEffect, useState } from 'react';
import {
  getBgVolume,
  getPlaybackSpeed,
  PLAYBACK_SPEEDS,
  setBgVolume,
  setPlaybackSpeed,
} from '../services/playerSettings';
import {
  DEFAULT_REMOTE_CONFIG,
  type AppRemoteConfig,
} from '../services/remoteConfig';
import { trackEvent } from '../services/analytics';
import type { God } from '../types/god';
import {
  ArrowBackIcon,
  ChevronRightIcon,
  CloseIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MailIcon,
  SparkleIcon,
} from './Icons';

interface SettingsModalProps {
  gods: God[];
  remoteConfig?: AppRemoteConfig;
  onClose: () => void;
}

interface PhynexApp {
  title: string;
  subtitle: string;
  iconUrl: string;
  playStoreUrl: string;
}

const FALLBACK_PHYNEX_APPS: PhynexApp[] = [
  {
    title: 'Vel Muruga (Vel Maaral)',
    subtitle: 'Devotional chants with synchronized lyrics',
    iconUrl: '/images/apps/app_velmaral.webp',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.phynex.velmaral',
  },
  {
    title: 'Abirami Anthathi',
    subtitle: 'Sacred Tamil hymns with lyrics',
    iconUrl: '/images/apps/app_abirami.webp',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.phynex.raja',
  },
  {
    title: 'Arya Vysya Pooja Vidhanam',
    subtitle: 'Pooja guide & devotional chants',
    iconUrl: '/images/apps/app_pooja.webp',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.Phynex.pooja',
  },
  {
    title: 'Soundarya Lahari',
    subtitle: 'Adi Shankaracharya hymns with lyrics',
    iconUrl: '/images/apps/app_soundaryalahari.webp',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.phynex.soundaryalahari',
  },
];

const BG_VOLUMES = [0.0, 0.4, 0.7, 1.0, 1.5, 2.0];

type ActiveView = 'main' | 'terms' | 'privacy';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  remoteConfig = DEFAULT_REMOTE_CONFIG,
  onClose,
}) => {
  const [speed, setSpeed] = useState<number>(() => getPlaybackSpeed());
  const [bgVol, setBgVol] = useState<number>(() => getBgVolume());
  const [activeView, setActiveView] = useState<ActiveView>('main');
  const [apps, setApps] = useState<PhynexApp[]>(FALLBACK_PHYNEX_APPS);

  useEffect(() => {
    let cancelled = false;
    fetch(`/apps.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          const valid = data.filter(
            (item): item is PhynexApp =>
              Boolean(item && typeof item.title === 'string' && typeof item.playStoreUrl === 'string')
          );
          if (valid.length > 0) setApps(valid);
        }
      })
      .catch(() => {
        // Keep fallback apps when offline or unavailable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeView !== 'main') setActiveView('main');
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, onClose]);

  const handleSpeedChange = (val: number) => {
    setSpeed(val);
    setPlaybackSpeed(val);
  };

  const handleBgVolumeChange = (val: number) => {
    setBgVol(val);
    setBgVolume(val);
  };

  return (
    <div
      className="dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="settings-modal">
        <div className="settings-modal-header">
          {activeView !== 'main' ? (
            <button
              type="button"
              className="settings-icon-btn"
              aria-label="Back to settings"
              onClick={() => setActiveView('main')}
            >
              <ArrowBackIcon size={22} color="#ffffff" />
            </button>
          ) : (
            <span className="settings-header-spacer" />
          )}
          <h2 className="settings-modal-title">
            {activeView === 'main'
              ? 'Settings'
              : activeView === 'terms'
                ? 'Terms & Conditions'
                : 'Privacy Policy'}
          </h2>
          <button
            type="button"
            className="settings-icon-btn"
            aria-label="Close settings"
            onClick={onClose}
          >
            <CloseIcon size={22} color="#ffffff" />
          </button>
        </div>

        <div className="settings-modal-body">
          {activeView === 'main' && (
            <>
              <div className="settings-section-label">PLAYBACK SETTINGS</div>
              <div className="settings-card">
                <div className="settings-group">
                  <div className="settings-group-title">Default Playback Speed</div>
                  <div className="settings-chip-row">
                    {PLAYBACK_SPEEDS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        className={`settings-chip ${speed === val ? 'active' : ''}`}
                        onClick={() => handleSpeedChange(val)}
                      >
                        {val}x
                      </button>
                    ))}
                  </div>
                </div>
                <div className="settings-divider" />
                <div className="settings-group">
                  <div className="settings-group-title">Background Music Volume</div>
                  <div className="settings-chip-row">
                    {BG_VOLUMES.map((val) => {
                      const label = val === 0 ? 'Off' : `${Math.round(val * 100)}%`;
                      const isActive = Math.abs(bgVol - val) < 0.05;
                      return (
                        <button
                          key={val}
                          type="button"
                          className={`settings-chip ${isActive ? 'active' : ''}`}
                          onClick={() => handleBgVolumeChange(val)}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {remoteConfig.features.showOtherApps && (
                <>
                  <div className="settings-section-label">OUR OTHER APPS</div>
                  <div className="settings-card settings-card-flush">
                    {apps.map((app, idx) => (
                      <React.Fragment key={app.playStoreUrl}>
                        <a
                          href={app.playStoreUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="settings-app-row"
                          onClick={() =>
                            trackEvent('app_click', app.title, {
                              url: app.playStoreUrl,
                            })
                          }
                        >
                          <img
                            src={app.iconUrl}
                            alt={app.title}
                            className="settings-app-icon"
                          />
                          <div className="settings-app-info">
                            <div className="settings-app-title">{app.title}</div>
                            <div className="settings-app-sub">{app.subtitle}</div>
                          </div>
                          <ExternalLinkIcon size={18} color="#ffd700" />
                        </a>
                        {idx < apps.length - 1 && (
                          <div className="settings-divider settings-divider-inset" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </>
              )}

              {remoteConfig.features.showContactCard && (
                <div className="settings-contact-pro">
                  <div className="contact-pro-glow" aria-hidden="true" />
                  <div className="contact-pro-top">
                    <div className="contact-pro-badge">
                      <SparkleIcon size={12} color="#ffd700" />
                      <span>{remoteConfig.contact.badge}</span>
                    </div>
                    <div className="contact-pro-icon-box">
                      <MailIcon size={20} color="#000000" />
                    </div>
                  </div>

                  <div className="contact-pro-title">
                    {remoteConfig.contact.title}
                  </div>
                  <div className="contact-pro-subtitle">
                    {remoteConfig.contact.subtitle}
                  </div>

                  {remoteConfig.contact.highlights.length > 0 && (
                    <div className="contact-pro-chips">
                      {remoteConfig.contact.highlights.map((item) => (
                        <span key={item} className="contact-pro-chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="contact-pro-messages">
                    <p className="contact-pro-msg">{remoteConfig.contact.messageEn}</p>
                    <p className="contact-pro-msg contact-pro-msg-ta">
                      {remoteConfig.contact.messageTa}
                    </p>
                  </div>

                  <div className="contact-pro-actions">
                    <a
                      href={`mailto:${remoteConfig.contact.email}?subject=Project%20%2F%20Inquiry%20-%20Phynex`}
                      className="contact-pro-cta"
                      onClick={() =>
                        trackEvent('contact_click', remoteConfig.contact.email, {
                          channel: 'email',
                        })
                      }
                    >
                      <span className="contact-pro-cta-left">
                        <MailIcon size={18} color="#000000" />
                        <span>{remoteConfig.contact.email}</span>
                      </span>
                      <ExternalLinkIcon size={16} color="#000000" />
                    </a>

                    {remoteConfig.contact.website && (
                      <a
                        href={remoteConfig.contact.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-pro-cta-secondary"
                        onClick={() =>
                          trackEvent('contact_click', remoteConfig.contact.websiteLabel, {
                            channel: 'website',
                          })
                        }
                      >
                        <span className="contact-pro-cta-left">
                          <GlobeIcon size={18} color="#ffd700" />
                          <span>{remoteConfig.contact.websiteLabel}</span>
                        </span>
                        <ExternalLinkIcon size={16} color="#ffd700" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="settings-section-label">LEGAL &amp; ABOUT</div>
              <div className="settings-card settings-card-flush">
                <button
                  type="button"
                  className="settings-action-row"
                  onClick={() => setActiveView('terms')}
                >
                  <span>Terms &amp; Conditions</span>
                  <ChevronRightIcon size={20} color="rgba(255,255,255,0.5)" />
                </button>
                <div className="settings-divider settings-divider-inset" />
                <button
                  type="button"
                  className="settings-action-row"
                  onClick={() => setActiveView('privacy')}
                >
                  <span>Privacy Policy</span>
                  <ChevronRightIcon size={20} color="rgba(255,255,255,0.5)" />
                </button>
                <div className="settings-divider settings-divider-inset" />
                <a
                  href="https://phynex.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="settings-action-row"
                >
                  <span>Visit phynex.in</span>
                  <ExternalLinkIcon size={18} color="#ffd700" />
                </a>
              </div>

              <div className="settings-footer-text">
                Jai Shree Ram Community • Powered by phynex.in
              </div>
            </>
          )}

          {activeView === 'terms' && (
            <div className="settings-legal-content">
              <p>
                Welcome to <strong>Jai Shree Ram Community</strong>, published by
                Phynex (phynex.in).
              </p>
              <h4>1. Use of Content</h4>
              <p>
                All devotional audio, stotrams, and synchronized lyrics are provided
                for personal, non-commercial spiritual and educational use. Please do
                not redistribute or resell the content without permission.
              </p>
              <h4>2. Internet &amp; Playback</h4>
              <p>
                An internet connection is required to stream audio and lyrics. Playback
                preferences are saved in your browser&apos;s local storage.
              </p>
              <h4>3. Advertisements</h4>
              <p>
                To keep this platform free for devotees, advertisements may be served
                via Google AdSense on the web and Google AdMob on our Android app.
              </p>
              <h4>4. External Links</h4>
              <p>
                Links to Google Play apps and phynex.in are governed by their
                respective terms and policies.
              </p>
              <h4>5. Updates</h4>
              <p>
                We may update these terms from time to time. Continued use of the
                website indicates acceptance of the updated terms.
              </p>
              <h4>6. Contact</h4>
              <p>For support or feedback, email phynex.tech@gmail.com or visit https://phynex.in.</p>
            </div>
          )}

          {activeView === 'privacy' && (
            <div className="settings-legal-content">
              <p>Jai Shree Ram Community respects your privacy.</p>
              <h4>1. Personal Information</h4>
              <p>
                We do not require account sign-up and do not collect your name, email
                address, or personal contacts.
              </p>
              <h4>2. Browser Storage</h4>
              <p>
                Playback speed, background music volume, and played song history are
                stored locally in your browser via <code>localStorage</code>.
              </p>
              <h4>3. Third-Party Advertising</h4>
              <p>
                Third-party vendors, including Google, may use cookies to serve ads
                based on prior visits to this or other websites. You can opt out of
                personalized advertising at Google Ads Settings.
              </p>
              <h4>4. Contact</h4>
              <p>Questions about privacy can be sent to phynex.tech@gmail.com or via https://phynex.in.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
