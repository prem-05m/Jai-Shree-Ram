import React, { useEffect, useRef } from 'react';
import { ADS_CONFIG } from '../config/adsConfig';
import { trackEvent } from '../services/analytics';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdSenseBannerProps {
  slot: string;
  format?: 'auto' | 'horizontal' | 'rectangle' | 'fluid';
  fullWidthResponsive?: boolean;
  className?: string;
}

export const AdSenseBanner: React.FC<AdSenseBannerProps> = ({
  slot,
  format = 'auto',
  fullWidthResponsive = true,
  className = '',
}) => {
  const pushedRef = useRef(false);
  const insRef = useRef<HTMLModElement | null>(null);
  const reportedRef = useRef(false);

  useEffect(() => {
    if (!ADS_CONFIG.enabled || !slot || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense push errors (e.g., ad blockers or unapproved domain)
    }
  }, [slot]);

  useEffect(() => {
    const el = insRef.current;
    if (!el || !ADS_CONFIG.enabled || !slot || reportedRef.current) return;

    const observer = new MutationObserver(() => {
      const status = el.getAttribute('data-ad-status');
      if (reportedRef.current) return;
      if (status === 'filled') {
        reportedRef.current = true;
        trackEvent('ad_filled', `Slot ${slot}`, { slot });
      } else if (status === 'unfilled') {
        reportedRef.current = true;
        trackEvent('ad_unfilled', `Slot ${slot}`, { slot });
      }
    });

    observer.observe(el, {
      attributes: true,
      attributeFilter: ['data-ad-status'],
    });
    return () => observer.disconnect();
  }, [slot]);

  if (!ADS_CONFIG.enabled || !slot) {
    return null;
  }

  return (
    <div className={`adsense-container ${className}`.trim()}>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block', width: '100%' }}
        data-ad-client={ADS_CONFIG.client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
      />
    </div>
  );
};
