import { ROOMS } from './data/roomsConfig';

export const TOTAL_SECONDS = 1800;
export const FILE_URL = '/Kamekura_Yilbasi_Kurtarma.xlsx';
export const FILE_NAME = 'Kamekura_Yilbasi_Kurtarma.xlsx';

export type Mode = 'solo' | 'team';

export interface Session {
  startTime: number;
  name: string;
  mode: Mode;
  room: number; // 0-based active room; 6 = finished
  hints: Record<number, number[]>; // roomIndex -> opened hint numbers (1|2)
  wrong: Record<number, number>;
  penalty: number; // hint + wrong penalties
  finishedAt?: number;
  saved?: boolean;
  entryKey?: string;
}

export interface LeaderEntry {
  id: string;
  name: string;
  mode: Mode;
  seconds: number;
  score: number;
}

const SESSION_KEY = 'kamekura_session_v1';
const BOARD_KEY = 'kamekura_board_v2'; // v2: demo records removed

export const loadSession = (): Session | null => {
  try {
    const s = localStorage.getItem(SESSION_KEY);
    return s ? (JSON.parse(s) as Session) : null;
  } catch {
    return null;
  }
};
export const saveSession = (s: Session | null) => {
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else localStorage.removeItem(SESSION_KEY);
};

export const ADMIN_PIN = '2026';

/** Names containing "test" or "deneme" are not saved to the leaderboard. */
export const isTestName = (name: string) => /test|deneme/i.test(name.replace(/İ/g, 'i').replace(/I/g, 'i'));

export const loadBoard = (): LeaderEntry[] => {
  try {
    const s = localStorage.getItem(BOARD_KEY);
    if (s) return JSON.parse(s);
  } catch { /* ignore */ }
  return [];
};
export const saveBoard = (b: LeaderEntry[]) => localStorage.setItem(BOARD_KEY, JSON.stringify(b));

export const normalizeNumeric = (v: string) => v.replace(/TL/gi, '').replace(/[.,\s]/g, '');

export const normalizeText = (v: string) =>
  v
    .trim()
    .replace(/İ/g, 'I').replace(/ı/g, 'I')
    .replace(/Ş/g, 'S').replace(/ş/g, 'S')
    .replace(/Ğ/g, 'G').replace(/ğ/g, 'G')
    .replace(/Ü/g, 'U').replace(/ü/g, 'U')
    .replace(/Ö/g, 'O').replace(/ö/g, 'O')
    .replace(/Ç/g, 'C').replace(/ç/g, 'C')
    .toUpperCase();

export type CheckResult = { ok: true } | { ok: false; trap?: string };

export function checkAnswer(roomIdx: number, input: string): CheckResult {
  const room = ROOMS[roomIdx];
  if (room.type === 'numeric') {
    const n = normalizeNumeric(input);
    if (/^\d+$/.test(n)) {
      const diff = Math.abs(parseInt(n, 10) - parseInt(room.answer, 10));
      if (diff <= (room.tolerance ?? 0)) return { ok: true };
    }
    const t = room.traps.find((x) => x.match(n));
    return { ok: false, trap: t?.message };
  }
  const n = normalizeText(input);
  if (n === normalizeText(room.answer)) return { ok: true };
  const t = room.traps.find((x) => x.match(n));
  return { ok: false, trap: t?.message };
}

export const speedBonus = (elapsed: number) => {
  const remaining = TOTAL_SECONDS - elapsed;
  return remaining > 0 ? Math.round(remaining * 0.5) : 0;
};

export const hintCost = (n: number) => (n === 1 ? 25 : 60);

export const baseScore = (s: Session) => Math.max(0, 1000 - s.penalty);

export const totalHints = (s: Session) => Object.values(s.hints).reduce((a, h) => a + h.length, 0);
export const totalWrong = (s: Session) => Object.values(s.wrong).reduce((a, b) => a + b, 0);
export const wrongPenalty = (s: Session) =>
  Object.values(s.wrong).reduce((a, w) => a + Math.max(0, w - 3) * 10, 0);
export const hintPenalty = (s: Session) =>
  Object.values(s.hints).flat().reduce((a, h) => a + hintCost(h), 0);

export const fmt = (sec: number) => {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};
