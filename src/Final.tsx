import { useEffect, useState } from 'react';
import { Download, RotateCcw, ShieldCheck } from 'lucide-react';
import { LiveLeaderboard } from './Shared';
import FireworksOverlay from './components/FireworksOverlay';
import { playVictorySound } from './utils/soundEffects';
import type { Theme } from './Controls';
import { FILE_NAME, FILE_URL, baseScore, fmt, isTestName, speedBonus, totalHints, totalWrong, wrongPenalty, hintPenalty, type Session } from './gameLogic';

export default function Final({ session, onReset, theme }: { session: Session; onReset: () => void; theme: Theme }) {
  const [celebrate, setCelebrate] = useState(1);
  // Victory sound together with the first fireworks (only right after finishing, not on page reload)
  useEffect(() => {
    if (session.finishedAt && Date.now() - session.finishedAt < 8000) playVictorySound();
  }, [session.finishedAt]);
  const recelebrate = () => { playVictorySound(); setCelebrate((c) => c + 1); };
  const elapsed = Math.floor(((session.finishedAt ?? Date.now()) - session.startTime) / 1000);
  const bonus = speedBonus(elapsed);
  const total = baseScore(session) + bonus;
  const hp = hintPenalty(session), wp = wrongPenalty(session);
  const cards = [
    ['Net Süre', fmt(elapsed), 'text-ink'],
    ['Toplam Puan', String(total), 'text-emerald1'],
    ['Kullanılan İpucu', String(totalHints(session)), 'text-amber1'],
    ['Hatalı Deneme', String(totalWrong(session)), 'text-crimson'],
  ];
  const rows: [string, number][] = [
    ['Başlangıç puanı', 1000],
    ['İpucu cezaları', -hp],
    ['Hatalı deneme cezaları (4. denemeden itibaren -10)', -wp],
    ['Hız bonusu', bonus],
  ];
  return (
    <div className="min-h-screen px-3 md:px-4 py-6 md:py-10 relative z-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <FireworksOverlay trigger={celebrate} theme={theme} />
        <div className="flex flex-wrap items-center gap-3 bg-emerald1/15 border border-emerald1 rounded-lg p-4 text-emerald1 font-head uppercase tracking-[0.15em] text-xl md:text-2xl">
          <ShieldCheck size={28} className="shrink-0" />
          <span className="flex-1 min-w-[200px]">SİSTEM KURTARILDI // KAMEKURA YENİ YIL SEVKİYATI AKTİF</span>
          <button onClick={recelebrate} className="min-h-12 md:min-h-0 md:py-1.5 px-3 rounded border border-emerald1 text-emerald1 text-sm font-body font-semibold normal-case tracking-normal hover:bg-emerald1/15">🎆 Tekrar Kutla</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cards.map(([l, v, c]) => (
            <div key={l} className="cyber bg-slate1 border border-line rounded-lg p-4">
              <div className="text-xs text-muted uppercase tracking-wider">{l}</div>
              <div className={`font-mono tabular-nums text-3xl font-bold mt-1 ${c}`}>{v}</div>
            </div>
          ))}
        </div>
        <div className="cyber bg-slate1 border border-line rounded-lg p-4 md:p-5">
          <div className="font-head uppercase tracking-[0.2em] text-lg text-cyan1 mb-3">Puan Hesaplama Dökümü</div>
          <div className="font-mono tabular-nums text-sm space-y-1.5">
            {rows.map(([l, v]) => (
              <div key={l} className="flex justify-between gap-3"><span className="text-muted">{l}</span><span className={v < 0 ? 'text-crimson' : 'text-emerald1'}>{v > 0 ? '+' : ''}{v}</span></div>
            ))}
            <div className="flex justify-between border-t border-line pt-2 mt-2 font-bold"><span>TOPLAM</span><span className="text-emerald1">{total}</span></div>
          </div>
          {isTestName(session.name) && (
            <div className="mt-4 text-xs font-body text-amber1 border border-amber1/50 bg-amber1/10 rounded px-3 py-2">
              🧪 Test Modu: İsim 'Test' içerdiği için skor liderlik tablosuna kaydedilmedi.
            </div>
          )}
        </div>
        <div className="cyber bg-slate1 border border-line rounded-lg p-4 md:p-5">
          <div className="font-head uppercase tracking-[0.2em] text-lg text-cyan1 mb-3">Liderlik Tablosu</div>
          <LiveLeaderboard currentId={session.entryKey} />
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={FILE_URL} download={FILE_NAME} className="flex items-center gap-2 min-h-12 px-4 rounded border border-cyan1 text-cyan1 text-sm font-semibold"><Download size={16} />Excel İndir</a>
          <button onClick={onReset} className="flex items-center gap-2 min-h-12 px-4 rounded bg-cyan1 text-navy text-sm font-bold"><RotateCcw size={16} />Yeni Oturum</button>
        </div>
      </div>
    </div>
  );
}
