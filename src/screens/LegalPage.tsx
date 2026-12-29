import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowBackIcon, ExternalLinkIcon, GlobeIcon, MailIcon } from '../components/Icons';

export type LegalPageKind = 'privacy' | 'terms' | 'about' | 'contact';

interface LegalPageProps {
  kind: LegalPageKind;
}

const TITLES: Record<LegalPageKind, string> = {
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  about: 'About Us',
  contact: 'Contact Us',
};

export const LegalPage: React.FC<LegalPageProps> = ({ kind }) => {
  const navigate = useNavigate();

  return (
    <main className="legal-page">
      <header className="legal-header">
        <button
          type="button"
          className="legal-back-btn"
          aria-label="Back to home"
          onClick={() => navigate('/')}
        >
          <ArrowBackIcon size={22} color="#ffffff" />
        </button>
        <h1 className="legal-header-title">{TITLES[kind]}</h1>
        <span className="legal-header-spacer" />
      </header>

      <article className="legal-content">
        {kind === 'privacy' && (
          <>
            <p className="legal-updated">Last updated: December 2026</p>
            <p>
              <strong>Jai Shree Ram Community</strong> (https://jaishreeram.phynex.in),
              published by <strong>Phynex</strong> (https://phynex.in), respects your privacy.
              This Privacy Policy explains how information is handled when you visit our website
              or use our mobile application.
            </p>

            <h2>1. Information We Collect</h2>
            <p>
              We do not require account registration and do not directly collect your name, phone
              number, or personal contacts.
            </p>

            <h2>2. Cookies &amp; Local Storage</h2>
            <p>
              We use browser <code>localStorage</code> to save your playback preferences (such as
              default playback speed, background music volume, and recently played songs).
            </p>

            <h2>3. Google AdSense &amp; Advertising Cookies</h2>
            <p>
              Third-party vendors, including <strong>Google</strong>, use cookies (such as the
              DoubleClick cookie) to serve ads based on a user&apos;s prior visits to this website
              or other websites on the internet. Google&apos;s use of advertising cookies enables
              it and its partners to serve ads based on your visits to this site and/or other
              sites.
            </p>
            <p>
              You may opt out of personalized advertising at any time by visiting{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="legal-link"
              >
                Google Ads Settings
              </a>
              .
            </p>

            <h2>4. Third-Party Links</h2>
            <p>
              Our website includes links to Google Play Store listings for other Phynex apps and
              to phynex.in. External sites are governed by their own privacy policies.
            </p>

            <h2>5. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us at{' '}
              <a href="mailto:phynex.tech@gmail.com" className="legal-link">
                phynex.tech@gmail.com
              </a>
              .
            </p>
          </>
        )}

        {kind === 'terms' && (
          <>
            <p className="legal-updated">Last updated: December 2026</p>
            <p>
              Welcome to <strong>Jai Shree Ram Community</strong> (https://jaishreeram.phynex.in),
              published by <strong>Phynex</strong>. By accessing this website, you agree to the
              following Terms and Conditions.
            </p>

            <h2>1. Use of Content</h2>
            <p>
              All devotional audio, stotrams, ashtothrams, and synchronized lyrics are provided
              for personal, non-commercial spiritual and educational use. You may not redistribute,
              re-upload, or sell the content without written permission.
            </p>

            <h2>2. Advertisements</h2>
            <p>
              To keep this devotional platform free for everyone, advertisements may be displayed
              via Google AdSense on the web and Google AdMob on our Android app.
            </p>

            <h2>3. Availability &amp; Changes</h2>
            <p>
              We may add new songs, deities, features, or update these terms from time to time
              without prior notice. Continued use of the platform indicates acceptance of any
              updated terms.
            </p>

            <h2>4. External Services</h2>
            <p>
              Links to Google Play apps and external websites are provided for convenience and
              are governed by their respective terms of service.
            </p>

            <h2>5. Contact</h2>
            <p>
              For support, copyright inquiries, or suggestions, email us at{' '}
              <a href="mailto:phynex.tech@gmail.com" className="legal-link">
                phynex.tech@gmail.com
              </a>
              .
            </p>
          </>
        )}

        {kind === 'about' && (
          <>
            <p>
              <strong>Jai Shree Ram Community</strong> is a devotional audio and synchronized
              lyrics platform created by <strong>Phynex</strong>. Our mission is to make sacred
              stotrams, ashtothrams, and devotional chants easy to listen to, read, and chant
              along with on both mobile and web.
            </p>

            <h2>What We Offer</h2>
            <ul className="legal-list">
              <li>Synchronized Tamil &amp; Sanskrit devotional lyrics with audio playback</li>
              <li>Adjustable playback speed (0.5x – 2.0x) and background music controls</li>
              <li>Clean, distraction-free experience across Android and web browsers</li>
              <li>Growing collection of hymns dedicated to Ganesh, Vishnu, Lakshmi, Saraswathi, and more</li>
            </ul>

            <h2>Published by Phynex</h2>
            <p>
              We build devotional apps, utility tools, and custom web/mobile solutions. Visit{' '}
              <a
                href="https://phynex.in"
                target="_blank"
                rel="noopener noreferrer"
                className="legal-link"
              >
                phynex.in
              </a>{' '}
              to explore more of our work.
            </p>
          </>
        )}

        {kind === 'contact' && (
          <>
            <p>
              For freelance projects, custom app or web development, collaborations, technical
              queries, suggestions, or general inquiries, feel free to reach out to us.
            </p>
            <p className="legal-tamil">
              ஃப்ரீலான்ஸ் திட்டங்கள், ஆப் அல்லது இணையதள உருவாக்கம், ஒத்துழைப்புகள், சந்தேகங்கள்,
              ஆலோசனைகள் மற்றும் பொதுவான விசாரணைகளுக்கு எங்களைத் தொடர்பு கொள்ளவும்.
            </p>

            <div className="legal-contact-actions">
              <a
                href="mailto:phynex.tech@gmail.com?subject=Project%20%2F%20Inquiry%20-%20Phynex"
                className="contact-pro-cta"
              >
                <span className="contact-pro-cta-left">
                  <MailIcon size={18} color="#000000" />
                  <span>phynex.tech@gmail.com</span>
                </span>
                <ExternalLinkIcon size={16} color="#000000" />
              </a>

              <a
                href="https://phynex.in"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-pro-cta-secondary"
              >
                <span className="contact-pro-cta-left">
                  <GlobeIcon size={18} color="#ffd700" />
                  <span>phynex.in</span>
                </span>
                <ExternalLinkIcon size={16} color="#ffd700" />
              </a>
            </div>
          </>
        )}
      </article>
    </main>
  );
};
