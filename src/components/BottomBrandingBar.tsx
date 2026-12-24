import React from 'react';

/**
 * Matches the Android bottom bar:
 *   - Reserved area for optional web ads (e.g. Google AdSense if configured later)
 *   - "powered by phynex.in" branding text
 */
export const BottomBrandingBar: React.FC = () => {
  return (
    <footer className="bottom-branding-bar">
      <div className="bottom-branding-text">powered by phynex.in</div>
    </footer>
  );
};
