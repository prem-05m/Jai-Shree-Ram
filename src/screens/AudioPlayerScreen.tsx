import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowBackIcon, PauseIcon, PlayArrowIcon } from '../components/Icons';
import { findSongAndPlaylist, isVishnuGod } from '../data/godsData';
import {
  loadLrcContent,
  parseLrcLyrics,
  shouldAddStanzaGap,
} from '../services/lrcParser';
import {
  PLAYBACK_SPEEDS,
  getBgVolume,
  getPlaybackSpeed,
  markSongCached,
  nextBgVolume,
  setBgVolume as saveBgVolume,
  setPlaybackSpeed as savePlaybackSpeed,
} from '../services/playerSettings';
import { trackEvent } from '../services/analytics';
import type { God, LyricLine } from '../types/god';

interface AudioPlayerScreenProps {
  gods: God[];
  isOnline: boolean;
}

export const AudioPlayerScreen: React.FC<AudioPlayerScreenProps> = ({
  gods,
  isOnline,
}) => {
  const { godId, songId } = useParams<{ godId: string; songId: string }>();
  const navigate = useNavigate();

  const god = useMemo(() => gods.find((g) => g.id === godId), [gods, godId]);
  const resolved = useMemo(() => {
    if (!god || !songId) return null;
    return findSongAndPlaylist(god, songId);
  }, [god, songId]);

  const initialPlaylist = resolved?.playlist ?? [];
  const initialIndex = useMemo(() => {
    if (!resolved) return 0;
    const idx = resolved.playlist.findIndex((s) => s.id === resolved.song.id);
    return idx >= 0 ? idx : 0;
  }, [resolved]);

  const [currentSongIndex, setCurrentSongIndex] = useState(initialIndex);
  useEffect(() => {
    setCurrentSongIndex(initialIndex);
  }, [initialIndex, godId, songId]);

  const currentSong = initialPlaylist[currentSongIndex] ?? resolved?.song ?? null;

  useEffect(() => {
    if (currentSong) {
      trackEvent('song_play', currentSong.title, {
        god_id: god?.id || '',
        song_id: currentSong.id,
      });
    }
  }, [currentSong?.id, currentSong?.title, god?.id]);
  const isVishnu = god ? isVishnuGod(god) : false;
  const isBgNil = currentSong?.bgAssetPath === 'NONE' || !currentSong?.bgUrl;

  const mainAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const connectedBgElRef = useRef<HTMLAudioElement | null>(null);
  const webAudioFailedRef = useRef(false);

  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(1);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(true);
  const [isLyricsLoading, setIsLyricsLoading] = useState(true);
  const [currentPositionMs, setCurrentPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);

  const [scale, setScale] = useState(1);
  const [playbackSpeed, setPlaybackSpeedState] = useState<number>(() =>
    getPlaybackSpeed()
  );
  const [bgVolume, setBgVolumeState] = useState<number>(() => getBgVolume());
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  // Set up Web Audio GainNode for >100% BG drone boost (matching Android LoudnessEnhancer)
  const applyBgGain = useCallback((vol: number) => {
    const bgEl = bgAudioRef.current;
    if (!bgEl) return;

    if (webAudioFailedRef.current) {
      bgEl.volume = Math.min(1, Math.max(0, vol));
      return;
    }

    if (vol <= 1.0 && !gainNodeRef.current) {
      bgEl.volume = Math.max(0, vol);
      return;
    }

    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) {
          webAudioFailedRef.current = true;
          bgEl.volume = Math.min(1, Math.max(0, vol));
          return;
        }
        audioCtxRef.current = new AudioCtx();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      if (connectedBgElRef.current !== bgEl) {
        const source = ctx.createMediaElementSource(bgEl);
        const gain = ctx.createGain();
        source.connect(gain);
        gain.connect(ctx.destination);
        gainNodeRef.current = gain;
        connectedBgElRef.current = bgEl;
        bgEl.volume = 1;
      }

      if (gainNodeRef.current) {
        // Clamp up to 2.0 (200%) smoothly
        gainNodeRef.current.gain.value = Math.max(0, Math.min(2.0, vol));
      }
    } catch {
      // If CORS blocks MediaElementSource, fall back cleanly to HTMLAudioElement.volume
      webAudioFailedRef.current = true;
      bgEl.volume = Math.min(1, Math.max(0, vol));
    }
  }, []);

  useEffect(() => {
    applyBgGain(bgVolume);
  }, [bgVolume, applyBgGain, currentSong?.bgUrl]);

  // Apply playback rate
  useEffect(() => {
    if (mainAudioRef.current) {
      mainAudioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed, currentSong?.id]);

  // Cleanup Web Audio context on unmount
  useEffect(() => {
    return () => {
      try {
        mainAudioRef.current?.pause();
        bgAudioRef.current?.pause();
        audioCtxRef.current?.close().catch(() => {});
      } catch {
        // ignore
      }
    };
  }, []);

  // Load lyrics whenever song changes
  useEffect(() => {
    if (!currentSong) return;
    let active = true;
    setLyrics([]);
    setIsLyricsLoading(true);
    lineRefs.current = [];
    if (lyricsContainerRef.current) {
      lyricsContainerRef.current.scrollTop = 0;
    }

    loadLrcContent(currentSong.lrcUrl)
      .then((text) => {
        if (!active) return;
        if (text) {
          setLyrics(parseLrcLyrics(text));
        } else {
          setLyrics([]);
        }
      })
      .finally(() => {
        if (active) setIsLyricsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentSong?.id, currentSong?.lrcUrl]);

  // Load & play main audio whenever song changes
  useEffect(() => {
    const audio = mainAudioRef.current;
    const bgAudio = bgAudioRef.current;
    if (!audio || !currentSong?.audioUrl) {
      setIsAudioLoading(false);
      return;
    }

    setCurrentPositionMs(0);
    setDurationMs(0);
    setIsAudioLoading(true);
    setAutoplayBlocked(false);

    audio.loop = !isVishnu;
    audio.playbackRate = playbackSpeed;
    audio.src = currentSong.audioUrl;
    audio.load();

    const startPlayback = async () => {
      try {
        await audio.play();
        setIsPlaying(true);
        setAutoplayBlocked(false);
        markSongCached(currentSong.id);
        if (bgAudio && !isBgNil && currentSong.bgUrl) {
          bgAudio.play().catch(() => {});
        }
      } catch {
        // Browser may require a click gesture to start audio
        setIsPlaying(false);
        setAutoplayBlocked(true);
      }
    };

    startPlayback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSong?.id, currentSong?.audioUrl, isVishnu]);

  // Pause audio if internet disconnects
  useEffect(() => {
    if (!isOnline) {
      mainAudioRef.current?.pause();
      bgAudioRef.current?.pause();
      setIsPlaying(false);
    }
  }, [isOnline]);

  const handlePlayNext = useCallback(() => {
    if (currentSongIndex < initialPlaylist.length - 1) {
      setCurrentSongIndex((i) => i + 1);
    }
  }, [currentSongIndex, initialPlaylist.length]);

  const handlePlayPrevious = useCallback(() => {
    const audio = mainAudioRef.current;
    if ((audio && audio.currentTime > 3) || currentSongIndex === 0) {
      if (audio) audio.currentTime = 0;
    } else {
      setCurrentSongIndex((i) => Math.max(0, i - 1));
    }
  }, [currentSongIndex]);

  const togglePlayPause = useCallback(() => {
    const audio = mainAudioRef.current;
    const bgAudio = bgAudioRef.current;
    if (!audio) return;

    if (audio.paused) {
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
          if (currentSong) markSongCached(currentSong.id);
          if (bgAudio && !isBgNil) {
            bgAudio.play().catch(() => {});
          }
        })
        .catch(() => {});
    } else {
      audio.pause();
      bgAudio?.pause();
      setIsPlaying(false);
    }
  }, [currentSong, isBgNil]);

  // Sync BG drone play/pause with main audio
  useEffect(() => {
    const bgAudio = bgAudioRef.current;
    if (!bgAudio || isBgNil) return;
    if (isPlaying) {
      bgAudio.play().catch(() => {});
    } else {
      bgAudio.pause();
    }
  }, [isPlaying, isBgNil, currentSong?.bgUrl]);

  // High-frequency lyric position polling while playing (100ms, same as Android)
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      const audio = mainAudioRef.current;
      if (audio) {
        setCurrentPositionMs(audio.currentTime * 1000);
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setDurationMs(audio.duration * 1000);
        }
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const currentLyricIndex = useMemo(() => {
    if (lyrics.length === 0) return 0;
    let idx = 0;
    for (let i = 0; i < lyrics.length; i++) {
      if (lyrics[i].timeMs <= currentPositionMs) idx = i;
      else break;
    }
    return idx;
  }, [lyrics, currentPositionMs]);

  // Smooth auto-scroll active lyric into view
  useEffect(() => {
    if (lyrics.length === 0) return;
    const el = lineRefs.current[currentLyricIndex];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentLyricIndex, lyrics.length]);

  // Media Session API (mirrors Android SongNotificationManager)
  useEffect(() => {
    if (!('mediaSession' in navigator) || !god || !currentSong) return;
    try {
      const artworkSrc = god.imageSrc || god.imageUrl || '/icons/app-icon.png';
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: god.name,
        album: 'Jai Shree Ram Community',
        artwork: [{ src: artworkSrc, sizes: '512x512', type: 'image/jpeg' }],
      });
      navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('previoustrack', () =>
        handlePlayPrevious()
      );
      navigator.mediaSession.setActionHandler('nexttrack', () =>
        handlePlayNext()
      );
    } catch {
      // ignore unsupported handlers
    }
  }, [god, currentSong, togglePlayPause, handlePlayPrevious, handlePlayNext]);

  const handleSpeedCycle = () => {
    const idx = PLAYBACK_SPEEDS.indexOf(
      playbackSpeed as (typeof PLAYBACK_SPEEDS)[number]
    );
    const nextSpeed = PLAYBACK_SPEEDS[(idx + 1) % PLAYBACK_SPEEDS.length];
    setPlaybackSpeedState(nextSpeed);
    savePlaybackSpeed(nextSpeed);
  };

  const handleBgVolumeCycle = () => {
    const nextVol = nextBgVolume(bgVolume);
    setBgVolumeState(nextVol);
    saveBgVolume(nextVol);
  };

  const handleSeekToLyric = (timeMs: number) => {
    const audio = mainAudioRef.current;
    if (audio) {
      audio.currentTime = timeMs / 1000;
      setCurrentPositionMs(timeMs);
    }
  };

  // Pinch-to-zoom touch handlers matching Android rememberTransformableState
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartScaleRef.current = scale;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / pinchStartDistRef.current;
      const next = Math.min(3, Math.max(0.5, pinchStartScaleRef.current * ratio));
      setScale(next);
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
  };

  if (!god || !currentSong) {
    return (
      <main className="player-screen">
        <div className="player-empty">
          <p>Song not found.</p>
          <button
            type="button"
            className="player-ctrl-btn"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </main>
    );
  }

  const progressPercent =
    durationMs > 0
      ? Math.min(100, Math.max(0, Math.floor((currentPositionMs * 100) / durationMs)))
      : 0;

  const isInitialLoading = isAudioLoading || isLyricsLoading;
  const loadingText =
    isAudioLoading && isLyricsLoading
      ? 'Loading song & lyrics...'
      : isAudioLoading
        ? 'Loading audio...'
        : 'Loading lyrics...';

  return (
    <main className="player-screen">
      {/* Main audio element */}
      <audio
        ref={mainAudioRef}
        preload="auto"
        onCanPlay={() => {
          setIsAudioLoading(false);
          const d = mainAudioRef.current?.duration;
          if (d && Number.isFinite(d) && d > 0) setDurationMs(d * 1000);
        }}
        onLoadedMetadata={() => {
          const d = mainAudioRef.current?.duration;
          if (d && Number.isFinite(d) && d > 0) setDurationMs(d * 1000);
        }}
        onWaiting={() => {
          if (durationMs === 0) setIsAudioLoading(true);
        }}
        onPlaying={() => {
          setIsAudioLoading(false);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={() => {
          const a = mainAudioRef.current;
          if (a) {
            setCurrentPositionMs(a.currentTime * 1000);
          }
        }}
        onEnded={() => {
          if (isVishnu) {
            if (currentSongIndex < initialPlaylist.length - 1) {
              setCurrentSongIndex((i) => i + 1);
            } else {
              navigate(-1);
            }
          } else {
            const a = mainAudioRef.current;
            if (a) {
              a.currentTime = 0;
              a.play().catch(() => {});
            }
          }
        }}
        onError={() => {
          setIsAudioLoading(false);
          setIsPlaying(false);
        }}
      />

      {/* Background drone audio element (Tanpura / Harmonium) */}
      {!isBgNil && currentSong.bgUrl && (
        <audio
          ref={bgAudioRef}
          src={currentSong.bgUrl}
          loop
          preload="auto"
        />
      )}

      {/* Floating Transparent Glass Control Bar at TOP */}
      <header className="player-glass-bar" role="region" aria-label="Audio controls">
        <div className="player-bar-main">
          <button
            type="button"
            className="player-icon-btn"
            onClick={() => navigate(-1)}
            aria-label="Back"
          >
            <ArrowBackIcon size={22} color="#FFFFFF" />
          </button>

          <div className="player-song-title" title={currentSong.title}>
            {currentSong.title}
          </div>

          <div className="player-primary-right">
            <button
              type="button"
              className="player-play-btn"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <PauseIcon size={30} color="#1DB954" />
              ) : (
                <PlayArrowIcon size={30} color="#1DB954" />
              )}
            </button>

            <span className="player-progress-pct">{progressPercent}%</span>
          </div>
        </div>

        <div className="player-controls-group">
          <button
            type="button"
            className="player-ctrl-btn"
            onClick={() => setScale((s) => Math.max(0.5, +(s - 0.1).toFixed(1)))}
            aria-label="Decrease text size"
          >
            A-
          </button>

          <button
            type="button"
            className="player-ctrl-btn"
            onClick={handleSpeedCycle}
            aria-label="Change playback speed"
          >
            {playbackSpeed}x
          </button>

          <button
            type="button"
            className="player-ctrl-btn"
            onClick={() => setScale((s) => Math.min(3.0, +(s + 0.1).toFixed(1)))}
            aria-label="Increase text size"
          >
            A+
          </button>

          {!isBgNil && (
            <button
              type="button"
              className="player-ctrl-btn player-ctrl-bg"
              onClick={handleBgVolumeCycle}
              aria-label="Change background drone volume"
            >
              {bgVolume === 0 ? 'BG: Off' : `BG: ${Math.round(bgVolume * 100)}%`}
            </button>
          )}
        </div>
      </header>

      {/* Main lyrics area */}
      <div
        className="player-lyrics-area"
        ref={lyricsContainerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {isInitialLoading ? (
          <div className="player-loading">
            <div className="gold-spinner" />
            <p className="player-loading-text">{loadingText}</p>
          </div>
        ) : lyrics.length === 0 ? (
          <div className="player-empty">Lyrics not available</div>
        ) : (
          <div className="player-lyrics-list">
            {lyrics.map((line, index) => {
              const isCurrent = index === currentLyricIndex;
              const isPast = index < currentLyricIndex;
              const addGap = shouldAddStanzaGap(currentSong.title, index);

              return (
                <button
                  key={`${index}-${line.timeMs}`}
                  ref={(el) => {
                    lineRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => handleSeekToLyric(line.timeMs)}
                  className={[
                    'lyric-line',
                    isCurrent ? 'lyric-line-active' : '',
                    isPast ? 'lyric-line-past' : '',
                    addGap ? 'lyric-line-gap' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    fontSize: `${(isCurrent ? 22 : 18) * scale}px`,
                  }}
                >
                  {line.text}
                </button>
              );
            })}

            <div
              className="lyric-powered-by"
              style={{ fontSize: `${19 * scale}px` }}
            >
              Powered by Phynex.in
            </div>
          </div>
        )}

        {autoplayBlocked && !isInitialLoading && (
          <button
            type="button"
            className="autoplay-banner"
            onClick={togglePlayPause}
          >
            Tap Play to start audio
          </button>
        )}
      </div>
    </main>
  );
};
