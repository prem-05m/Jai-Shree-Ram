import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { BottomBrandingBar } from './components/BottomBrandingBar';
import { ConnectionLostPopup } from './components/ConnectionLostPopup';
import { DEFAULT_GODS } from './data/godsData';
import { AudioPlayerScreen } from './screens/AudioPlayerScreen';
import { FolderListScreen } from './screens/FolderListScreen';
import { GodDetailScreen } from './screens/GodDetailScreen';
import { HomeScreen } from './screens/HomeScreen';
import { IntroVideoScreen } from './screens/IntroVideoScreen';
import { LegalPage } from './screens/LegalPage';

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

  const isAudioPlayer = location.pathname.startsWith('/player/');
  const isIntroVideo = location.pathname.startsWith('/intro/');
  const hideBottomBar = isAudioPlayer || isIntroVideo;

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
        <Route path="*" element={<HomeScreen gods={gods} />} />
      </Routes>

      {!hideBottomBar && <BottomBrandingBar />}

      {!isOnline && <ConnectionLostPopup onRetry={handleRetryConnection} />}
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
