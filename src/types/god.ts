export interface Song {
  id: string;
  title: string;
  audioAssetPath?: string | null;
  audioUrl?: string | null;
  lrcAssetPath?: string | null;
  lrcUrl?: string | null;
  isFolder?: boolean;
  folderPath?: string | null;
  bgAssetPath?: string | null;
  bgUrl?: string | null;
  subSongs?: Song[];
}

export interface God {
  id: string;
  name: string;
  imageSrc: string;
  imageUrl?: string | null;
  introVideoUrl?: string | null;
  rawBgSrc?: string | null;
  songs: Song[];
}

export interface LyricLine {
  timeMs: number;
  text: string;
}
