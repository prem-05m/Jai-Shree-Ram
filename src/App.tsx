import React, { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { BottomBrandingBar } from './components/BottomBrandingBar';
import { ConnectionLostPopup } from './components/ConnectionLostPopup';
import { DEFAULT_GODS } from './data/godsData';
import { AdminScreen } from './screens/AdminScreen';
import { AudioPlayerScreen } from './screens/AudioPlayerScreen';
import { FolderListScreen } from './screens/FolderListScreen';
import { GodDetailScreen } from './screens/GodDetailScreen';
import { HomeScreen } from './screens/HomeScreen';
import { IntroVideoScreen } from './screens/IntroVideoScreen';
import { LegalPage } from './screens/LegalPage';
import { initExternalAnalytics, trackEvent } from './services/analytics';

const AppShell: React.FC = () => {
  const location = useLocation();
  const gods = DEFAULT_GODS;
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    initExternalAnalytics();
  }, []);

  useEffect(() => {
    trackEvent('page_view', location.pathname || '/');
  }, [location.pathname]);

  // Real-time session duration tracking (15s heartbeat while visible)
  useEffect(() => {
    let lastTick = Date.now();

    const flushElapsed = () => {
      if (document.visibilityState !== 'visible') {
        lastTick = Date.now();
        return;
      }
      const now = Date.now();
      const deltaSec = Math.round((now - lastTick) / 1000);
      lastTick = now;
      if (deltaSec >= 2 && deltaSec <= 120) {
        trackEvent('time_ping', location.pathname || '/', undefined, deltaSec);
      }
    };

    const interval = window.setInterval(flushElapsed, 15000);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushElapsed();
      } else {
        lastTick = Date.now();
      }
    };
    const onPageHide = () => flushElapsed();

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [location.pathname]);

  const isAudioPlayer = location.pathname.startsWith('/player/');
  const isIntroVideo = location.pathname.startsWith('/intro/');
  const isAdmin = location.pathname.startsWith('/admin');
  const hideBottomBar = isAudioPlayer || isIntroVideo || isAdmin;

  const handleRetryConnection = () => {
    setIsOnline(navigator.onLine);
  };

  return (
    <div className="app-root">
      <Routes>
        <Route path="/" element={<HomeScreen gods={gods} />} />
        <Route
          path="/intro/:godId"
          element={<IntroVideoScreen gods={gods} isOnline={isOnline} />}
        />
        <Route path="/god/:godId" element={<GodDetailScreen gods={gods} />} />
        <Route
          path="/folder/:godId/:songId"
          element={<FolderListScreen gods={gods} />}
        />
        <Route
          path="/player/:godId/:songId"
          element={<AudioPlayerScreen gods={gods} isOnline={isOnline} />}
        />
        <Route path="/about" element={<LegalPage kind="about" />} />
        <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
        <Route path="/terms" element={<LegalPage kind="terms" />} />
        <Route path="/contact" element={<LegalPage kind="contact" />} />
        <Route path="/admin" element={<AdminScreen />} />
        <Route path="*" element={<HomeScreen gods={gods} />} />
      </Routes>

      {!hideBottomBar && <BottomBrandingBar />}

      {!isOnline && <ConnectionLostPopup onRetry={handleRetryConnection} />}
      <Analytics />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
};

export default App;
