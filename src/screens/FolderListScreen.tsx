import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowBackIcon, PlayArrowIcon } from '../components/Icons';
import type { God } from '../types/god';

interface FolderListScreenProps {
  gods: God[];
}

export const FolderListScreen: React.FC<FolderListScreenProps> = ({ gods }) => {
  const { godId, songId } = useParams<{ godId: string; songId: string }>();
  const navigate = useNavigate();

  const god = gods.find((g) => g.id === godId);
  const parentSong = god?.songs.find((s) => s.id === songId);

  if (!god || !parentSong) {
    return (
      <main className="detail-screen detail-screen-fallback">
        <header className="detail-topbar">
          <button
            type="button"
            className="detail-back-btn"
            onClick={() => navigate(-1)}
            aria-label="Back"
          >
            <ArrowBackIcon size={24} color="#000042" />
          </button>
          <h1 className="detail-topbar-title" style={{ color: '#000042' }}>
            Not Found
          </h1>
        </header>
      </main>
    );
  }

  const bgImage = god.rawBgSrc || null;
  const subSongs = parentSong.subSongs ?? [];

  return (
    <main
      className="detail-screen"
      style={{ backgroundColor: bgImage ? '#000000' : '#F5F5F7' }}
    >
      {bgImage && (
        <>
          <img src={bgImage} alt="" className="detail-bg-image" />
          <div
            className="detail-bg-overlay"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.15)' }}
          />
        </>
      )}

      <div className="detail-content">
        <header className="detail-topbar">
          <button
            type="button"
            className="detail-back-btn"
            onClick={() => navigate(-1)}
            aria-label="Back"
          >
            <ArrowBackIcon size={24} color="#000042" />
          </button>
          <h1
            className="detail-topbar-title"
            style={{ color: '#000042' }}
          >
            {parentSong.title}
          </h1>
        </header>

        <div className="detail-body">
          <h2 className="detail-section-title">Songs</h2>

          <ul className="song-list">
            {subSongs.map((sub) => (
              <li key={sub.id}>
                <button
                  type="button"
                  className="song-card"
                  onClick={() => navigate(`/player/${god.id}/${sub.id}`)}
                >
                  <PlayArrowIcon
                    size={24}
                    color="#000042"
                    className="song-card-icon"
                  />
                  <span className="song-card-title">{sub.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
};
