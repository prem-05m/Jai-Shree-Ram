import React from 'react';
import { Link } from 'react-router-dom';
import { ADS_CONFIG } from '../config/adsConfig';
import { AdSenseBanner } from './AdSenseBanner';

/**
 * Bottom bar with:
 *   - Policy-safe Google AdSense banner slot (renders only when a real slot ID is set)
 *   - Direct legal/policy links required for Google AdSense review
 *   - "powered by phynex.in" branding text
 */
export const BottomBrandingBar: React.FC = () => {
  return (
    <footer className="bottom-branding-bar">
      {ADS_CONFIG.slots.bottomBanner && (
        <AdSenseBanner
          slot={ADS_CONFIG.slots.bottomBanner}
          format="horizontal"
          className="bottom-adsense-slot"
        />
      )}
      <nav className="bottom-footer-links" aria-label="Legal and site links">
        <Link to="/about">About</Link>
        <span aria-hidden="true">·</span>
        <Link to="/privacy-policy">Privacy Policy</Link>
        <span aria-hidden="true">·</span>
        <Link to="/terms">Terms</Link>
        <span aria-hidden="true">·</span>
        <Link to="/contact">Contact</Link>
      </nav>
      <div className="bottom-branding-text">powered by phynex.in</div>
    </footer>
  );
};
