import React, { useEffect, useState } from 'react';
import { collectAllPlayableSongs } from '../data/godsData';
import {
  getBrowserStorageEstimate,
  getCachedSongIds,
} from '../services/playerSettings';
import type { God } from '../types/god';
import { InfoIcon } from './Icons';

interface SongDownloadsDialogProps {
  gods: God[];
  onClose: () => void;
}

export const SongDownloadsDialog: React.FC<SongDownloadsDialogProps> = ({
  gods,
  onClose,
}) => {
  const [storageSize, setStorageSize] = useState('...');
  const totalCount = collectAllPlayableSongs(gods).length;
  const cachedCount = Math.min(getCachedSongIds().length, totalCount);
  const progress = totalCount > 0 ? (cachedCount / totalCount) * 100 : 0;

  useEffect(() => {
    let active = true;
    getBrowserStorageEstimate().then((size) => {
      if (active) setStorageSize(size);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div
        className="info-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="downloads-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="info-dialog-header">
          <InfoIcon size={24} color="#FFD700" />
          <h2 id="downloads-dialog-title" className="info-dialog-title">
            Song Downloads
          </h2>
        </div>

        <div className="info-dialog-body">
          <p className="info-dialog-stat">
            Played / Cached: {cachedCount} / {totalCount} songs
          </p>

          {totalCount > 0 && (
            <div className="info-progress-track">
              <div
                className="info-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <p className="info-dialog-sub">Browser storage: {storageSize}</p>
          <p className="info-dialog-note">
            Songs load directly from the app media folder and are cached by your
            browser when played for the first time.
          </p>
        </div>

        <div className="info-dialog-actions">
          <button
            type="button"
            className="info-dialog-ok"
            onClick={onClose}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
