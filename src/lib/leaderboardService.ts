import { useEffect, useState } from 'react';
import { onValue, push, ref, remove, set } from 'firebase/database';
import { db } from './firebase';
import { loadBoard, saveBoard, type LeaderEntry, type Mode } from '../gameLogic';

export interface ScoreInput {
  name: string;
  mode: Mode;
  score: number;
  elapsedSeconds: number;
  hintsUsed: number;
  wrongAttempts: number;
}

export type BoardSource = 'live' | 'local';
type Listener = (entries: LeaderEntry[], source: BoardSource) => void;

const localListeners = new Set<Listener>();
const emitLocal = () => localListeners.forEach((l) => l(loadBoard(), 'local'));

/** Sort: score desc, then elapsed seconds asc. */
export const sortEntries = (e: LeaderEntry[]) =>
  [...e].sort((a, b) => b.score - a.score || a.seconds - b.seconds);

export function subscribeBoard(cb: Listener): () => void {
  let unsubDb: () => void = () => {};
  const startLocal = () => {
    localListeners.add(cb);
    cb(loadBoard(), 'local');
  };
  if (!db) {
    startLocal();
  } else {
    try {
      unsubDb = onValue(
        ref(db, 'leaderboard'),
        (snap) => {
          const val = (snap.val() ?? {}) as Record<string, Record<string, unknown>>;
          const list: LeaderEntry[] = [];
          for (const [id, v] of Object.entries(val)) {
            if (!v || typeof v.name !== 'string' || typeof v.score !== 'number') continue;
            list.push({
              id,
              name: v.name,
              mode: v.mode === 'team' ? 'team' : 'solo',
              score: v.score,
              seconds: typeof v.elapsedSeconds === 'number' ? v.elapsedSeconds : 0,
            });
          }
          cb(list, 'live');
        },
        (err) => {
          console.warn('Firebase okuma hatası, yerel yedeğe geçildi.', err);
          unsubDb();
          startLocal();
        },
      );
    } catch (e) {
      console.warn('Firebase dinleme hatası, yerel yedeğe geçildi.', e);
      startLocal();
    }
  }
  return () => {
    unsubDb();
    localListeners.delete(cb);
  };
}

/** Pushes a score and returns the entry key (available immediately). */
export function pushScore(input: ScoreInput): string {
  const payload = { ...input, createdAt: Date.now() };
  const toLocal = (id: string) => {
    saveBoard([...loadBoard(), { id, name: input.name, mode: input.mode, score: input.score, seconds: input.elapsedSeconds }]);
    emitLocal();
  };
  if (db) {
    try {
      const r = push(ref(db, 'leaderboard'));
      const key = r.key as string;
      set(r, payload).catch((e) => {
        console.warn('Firebase yazma hatası, yerel yedeğe kaydedildi.', e);
        toLocal(key);
      });
      return key;
    } catch (e) {
      console.warn('Firebase yazma hatası, yerel yedeğe kaydedildi.', e);
    }
  }
  const id = 'local-' + Date.now();
  toLocal(id);
  return id;
}

export async function clearBoard(): Promise<void> {
  saveBoard([]);
  emitLocal();
  if (db) await remove(ref(db, 'leaderboard'));
}

export function useLeaderboard() {
  const [state, setState] = useState<{ entries: LeaderEntry[]; source: BoardSource }>({ entries: [], source: 'live' });
  useEffect(() => subscribeBoard((entries, source) => setState({ entries: sortEntries(entries), source })), []);
  return state;
}
