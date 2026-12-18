import { useEffect, useState } from 'react';
import Lobby from './Lobby';
import AdminModal from './AdminModal';
import Game from './Game';
import Final from './Final';
import ExcelBackground from './ExcelBackground';
import { isSoundOn, setSoundOn } from './utils/soundEffects';
import type { Theme } from './Controls';
import { ROOMS } from './data/roomsConfig';
import { baseScore, isTestName, loadSession, saveSession, speedBonus, totalHints, totalWrong, type Mode, type Session } from './gameLogic';
import { clearBoard, pushScore } from './lib/leaderboardService';

export default function App() {
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [now, setNow] = useState(Date.now());
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('kamekura_theme') === 'light' ? 'light' : 'dark'));
  const [sound, setSound] = useState(isSoundOn());
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    localStorage.setItem('kamekura_theme', theme);
  }, [theme]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  const toggleSound = () => { setSoundOn(!sound); setSound(!sound); };

  const update = (s: Session | null) => { saveSession(s); setSession(s); };

  const start = (name: string, mode: Mode) =>
    update({ startTime: Date.now(), name, mode, room: 0, hints: {}, wrong: {}, penalty: 0 });

  const finish = (s: Session) => {
    const finishedAt = Date.now();
    const elapsed = Math.floor((finishedAt - s.startTime) / 1000);
    const done: Session = { ...s, finishedAt, saved: true };
    if (!isTestName(s.name)) {
      done.entryKey = pushScore({
        name: s.name,
        mode: s.mode,
        score: baseScore(s) + speedBonus(elapsed),
        elapsedSeconds: elapsed,
        hintsUsed: totalHints(s),
        wrongAttempts: totalWrong(s),
      });
    }
    update(done);
  };

  const reset = () => update(null);

  const elapsed = session ? Math.max(0, Math.floor((now - session.startTime) / 1000)) : 0;
  let screen;
  if (!session) screen = <Lobby onStart={start} theme={theme} onTheme={toggleTheme} onAdmin={() => setAdmin(true)} />;
  else if (session.room >= ROOMS.length) screen = <Final session={session} onReset={reset} theme={theme} />;
  else screen = <Game session={session} elapsed={elapsed} theme={theme} onTheme={toggleTheme} sound={sound} onSound={toggleSound} onChange={update} onFinish={finish} onReset={reset} onAdmin={() => setAdmin(true)} />;
  return (
    <>
      <ExcelBackground />
      {screen}
      {admin && (
        <AdminModal
          onClose={() => setAdmin(false)}
          onClearBoard={() => clearBoard()}
          onResetAll={async () => { update(null); await clearBoard(); }}
        />
      )}
    </>
  );
}
