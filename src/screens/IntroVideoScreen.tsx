import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CloseIcon, PlayArrowIcon } from '../components/Icons';
import type { God } from '../types/god';

interface IntroVideoScreenProps {
  gods: God[];
  isOnline: boolean;
}

export const IntroVideoScreen: React.FC<IntroVideoScreenProps> = ({
  gods,
  isOnline,
}) => {
  const { godId } = useParams<{ godId: string }>();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapRef = useRef<number>(0);
  const [needsInteraction, setNeedsInteraction] = useState(false);

  const god = gods.find((g) => g.id === godId);

  const goNext = useCallback(() => {
    if (!god) {
      navigate('/', { replace: true });
      return;
    }
    if (god.songs.length === 1 && god.songs[0].isFolder) {
      navigate(`/folder/${god.id}/${god.songs[0].id}`, { replace: true });
    } else {
      navigate(`/god/${god.id}`, { replace: true });
    }
  }, [god, navigate]);

  useEffect(() => {
    if (!god || !god.introVideoUrl) {
      goNext();
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    const tryPlay = async () => {
      try {
        await video.play();
        setNeedsInteraction(false);
      } catch {
        // Browsers often block unmuted autoplay; let user tap once to start with sound
        setNeedsInteraction(true);
      }
    };
    tryPlay();
  }, [god, goNext]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!isOnline) {
      video.pause();
    }
  }, [isOnline]);

  const handleManualPlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      await video.play();
      setNeedsInteraction(false);
    } catch {
      goNext();
    }
  };

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      goNext();
    }
    lastTapRef.current = now;
  };

  if (!god || !god.introVideoUrl) return null;

  return (
    <main
      className="intro-screen"
      onDoubleClick={goNext}
      onTouchEnd={handleDoubleTap}
    >
      <video
        ref={videoRef}
        src={god.introVideoUrl}
        className="intro-video"
        playsInline
        preload="auto"
        onEnded={goNext}
        onError={() => {
          if (isOnline) {
            goNext();
          }
        }}
      />

      {needsInteraction && (
        <button
          type="button"
          className="intro-play-overlay"
          onClick={handleManualPlay}
          aria-label="Play intro video"
        >
          <span className="intro-play-circle">
            <PlayArrowIcon size={44} color="#FFFFFF" />
          </span>
          <span className="intro-play-label">Tap to play intro</span>
        </button>
      )}

      <button
        type="button"
        className="intro-skip-btn"
        onClick={goNext}
        aria-label="Skip Video"
        title="Skip Video"
      >
        <CloseIcon size={24} color="#FFFFFF" />
      </button>
    </main>
  );
};
