import type { LyricLine } from '../types/god';

const lrcMemoryCache = new Map<string, string>();

function isBranding(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes('lrc generator') ||
    lower.includes('lrcgenerator') ||
    lower.includes('lrc-generator') ||
    lower.includes('phynex')
  );
}

export function sanitizeLrcString(raw: string): string {
  if (!raw || !raw.trim()) return raw;

  const text = raw.replace(/\[re:.*?\]/gi, '[re:Phynex.in]');
  const lines = text.split(/\r?\n/);
  const tsRegex = /^\[(\d{2}):(\d{2}(?:\.\d{2,3})?)\](.*)$/;
  let lastMin = 0;
  let lastSec = 0;
  let lastFrac = '00';

  const filteredLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    const match = trimmed.match(tsRegex);
    if (match) {
      const min = parseInt(match[1], 10);
      const secParts = match[2].split('.');
      if (!Number.isNaN(min)) {
        lastMin = min;
        lastSec = parseInt(secParts[0] ?? String(lastSec), 10) || lastSec;
        lastFrac = secParts[1] ?? '00';
      }
      const content = (match[3] ?? '').trim();
      if (isBranding(content)) continue;
      filteredLines.push(line);
    } else {
      if (isBranding(trimmed)) continue;
      filteredLines.push(line);
    }
  }

  while (
    filteredLines.length > 0 &&
    !filteredLines[filteredLines.length - 1].trim()
  ) {
    filteredLines.pop();
  }

  const totalSec = lastMin * 60 + lastSec + 3;
  const newM = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const newS = String(totalSec % 60).padStart(2, '0');
  filteredLines.push(`[${newM}:${newS}.${lastFrac}]Powered by Phynex.in`);

  return filteredLines.join('\n');
}

export function parseLrcLyrics(lrcText: string): LyricLine[] {
  const parsedLyrics: LyricLine[] = [];
  const regex = /^\[(\d{2}):(\d{2})(?:\.(\d{1,3}))?\](.*)$/;
  const tagRegex = /^\[[a-zA-Z]+:.*?\]$/;

  const lines = lrcText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || tagRegex.test(line)) continue;

    const match = line.match(regex);
    if (match) {
      const min = parseInt(match[1], 10) || 0;
      const sec = parseInt(match[2], 10) || 0;
      const fracStr = match[3] ?? '';
      let fracMs = 0;
      if (fracStr.length === 3) fracMs = parseInt(fracStr, 10) || 0;
      else if (fracStr.length === 2) fracMs = (parseInt(fracStr, 10) || 0) * 10;
      else if (fracStr.length === 1) fracMs = (parseInt(fracStr, 10) || 0) * 100;

      const timeMs = min * 60 * 1000 + sec * 1000 + fracMs;
      const text = (match[4] ?? '').trim();
      parsedLyrics.push({ timeMs, text });
    } else if (parsedLyrics.length > 0) {
      const last = parsedLyrics[parsedLyrics.length - 1];
      parsedLyrics[parsedLyrics.length - 1] = {
        ...last,
        text: `${last.text}\n${line}`,
      };
    }
  }

  const finalLyrics: LyricLine[] = [];
  for (const lyric of parsedLyrics) {
    const text = lyric.text.trim();
    if (isBranding(text)) {
      continue;
    } else if (text.includes('\n') && text.split('\n').some(isBranding)) {
      const cleanText = text
        .split('\n')
        .filter((l) => !isBranding(l))
        .join('\n')
        .trim();
      if (cleanText) finalLyrics.push({ ...lyric, text: cleanText });
    } else if (text) {
      finalLyrics.push(lyric);
    }
  }

  while (
    finalLyrics.length > 0 &&
    !finalLyrics[finalLyrics.length - 1].text.trim()
  ) {
    finalLyrics.pop();
  }

  return finalLyrics;
}

export async function loadLrcContent(
  lrcUrl?: string | null
): Promise<string | null> {
  if (!lrcUrl) return null;

  const cached = lrcMemoryCache.get(lrcUrl);
  if (cached) return cached;

  try {
    const response = await fetch(lrcUrl);
    if (!response.ok) return null;
    const raw = await response.text();
    const sanitized = sanitizeLrcString(raw);
    lrcMemoryCache.set(lrcUrl, sanitized);
    return sanitized;
  } catch (err) {
    console.error('Error fetching LRC:', err);
    return null;
  }
}

export function shouldAddStanzaGap(songTitle: string, index: number): boolean {
  switch (songTitle) {
    case 'Ganesa Stavam':
      return index === 1 || (index >= 2 && (index - 1) % 4 === 0);
    case 'Ganesa Bhujangam':
    case 'Mahalakshmi Ashtakam':
    case 'கனகதாரா ஸ்தோத்திரம்':
      return index === 0 || (index >= 1 && index % 4 === 0);
    case 'Saraswati Dwadasa Nama Stotram':
      return index === 0 || (index >= 1 && index % 2 === 0);
    default:
      return false;
  }
}
