/**
 * Central Google AdSense configuration.
 *
 * Replace the empty slot strings with your real Display Ad unit slot IDs
 * from AdSense -> Ads -> By ad unit -> Display ads once your site is approved.
 */
export const ADS_CONFIG = {
  enabled: true,
  client: 'ca-pub-9270360970343556',
  slots: {
    /** Bottom banner shown on Home / God Detail / Folder List / Legal pages */
    bottomBanner: '8666704215',
  },
} as const;
