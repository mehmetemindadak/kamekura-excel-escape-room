import { useState } from 'react';
import { X, Trophy } from 'lucide-react';
import { CASE_TEXT, CASE_TITLE } from './data/roomsConfig';
import { fmt, type LeaderEntry } from './gameLogic';
import { useLeaderboard } from './lib/leaderboardService';

export function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`'))
          return <code key={i} className="font-mono tabular-nums text-[0.85em] bg-badge text-badgetxt border border-badgeline px-1.5 py-0.5 rounded break-all">{p.slice(1, -1)}</code>;
        if (p.startsWith('**')) return <strong key={i} className="text-ink font-semibold">{p.slice(2, -2)}</strong>;
        if (p.startsWith('*')) return <em key={i} className="text-muted">{p.slice(1, -1)}</em>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

export function CaseFile() {
  return (
    <div className="font-body text-sm leading-relaxed text-muted space-y-4">
      <h2 className="font-head uppercase tracking-[0.15em] text-2xl text-ink">{CASE_TITLE}</h2>
      <div>
        <p className="text-ink font-semibold mb-1">{CASE_TEXT.summaryTitle}</p>
        <p>
          E-ticaret platformu <b className="text-ink">Kamekura</b>, yılın en yoğun dönemi olan yeni yıl kampanyaları ve hediye sevkiyatları sürerken kritik bir siber sabotaja uğradı. Yıl sonu finansal kapanışına ve son kargo çıkışına dakikalar kala veritabanına sızan zararlı bir otomasyon betiği, kayıtları tamamen silmek yerine fark edilmesini zorlaştıracak şekilde <b className="text-ink">veriyi zehirledi</b> ve ana sipariş panelini kilitledi.
        </p>
      </div>
      <div>
        <p className="text-ink font-semibold mb-1">{CASE_TEXT.damageTitle}</p>
        <ol className="list-decimal pl-5 space-y-1.5">
          {CASE_TEXT.damages.map(([t, d]) => (
            <li key={t}><b className="text-ink">{t}</b> {d}</li>
          ))}
        </ol>
      </div>
      <div>
        <p className="text-ink font-semibold mb-1">{CASE_TEXT.roleTitle}</p>
        <p>
          Kamekura'nın <b className="text-ink">Veri Kurtarma Uzmanı</b> olarak acil müdahale ekibine atandın. Yeni yıl sevkiyatları tamamen durmadan ve yıl sonu kapanışı yanmadan önce <b className="text-ink">30 dakikan</b> var. İndireceğin ham sipariş dosyasını Excel ile adım adım temizleyip analiz ederek 6 güvenlik odasının kilidini açmalı ve sistemi normale döndürmelisin.
        </p>
      </div>
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 md:p-4" onClick={onClose}>
      <div className={`bg-slate1 border border-line rounded-lg w-full ${wide ? 'max-w-3xl' : 'max-w-2xl'} max-h-[85vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-line sticky top-0 bg-slate2">
          <span className="font-head uppercase tracking-[0.2em] text-lg text-cyan1">{title}</span>
          <button onClick={onClose} className="w-12 h-12 -mr-3 flex items-center justify-center text-muted hover:text-ink"><X size={18} /></button>
        </div>
        <div className="p-4 md:p-5">{children}</div>
      </div>
    </div>
  );
}

export function LiveLeaderboard({ currentId }: { currentId?: string }) {
  const { entries, source } = useLeaderboard();
  return (
    <div>
      <Leaderboard entries={entries} currentId={currentId} />
      <p className="mt-2 text-[10px] font-mono text-muted">
        {source === 'live' ? '● Canlı (Firebase)' : '○ Çevrimdışı — yerel yedek kullanılıyor'}
      </p>
    </div>
  );
}

export function Leaderboard({ entries, currentId }: { entries: LeaderEntry[]; currentId?: string }) {
  const [tab, setTab] = useState<'all' | 'solo' | 'team'>('all');
  const tabs = [['all', 'Tümü'], ['solo', 'Tek Kişilik'], ['team', 'Ekip']] as const;
  const rows = entries
    .filter((e) => tab === 'all' || e.mode === tab)
    .sort((a, b) => b.score - a.score || a.seconds - b.seconds);
  const cols = 'grid-cols-[2rem_1fr_3.5rem_4rem] sm:grid-cols-[2.5rem_1fr_5rem_5rem_4.5rem]';
  return (
    <div>
      <div className="flex gap-2 mb-3 flex-wrap">
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`min-h-12 md:min-h-0 px-3 md:py-1.5 rounded text-xs font-semibold border ${tab === k ? 'bg-cyan1 text-navy border-cyan1' : 'border-line text-muted hover:text-ink'}`}>{l}</button>
        ))}
      </div>
      <div className="border border-line rounded overflow-hidden">
        <div className={`grid ${cols} px-3 py-2 bg-slate2 text-[11px] uppercase tracking-wider text-muted`}>
          <span>#</span><span>Ad</span><span className="hidden sm:block">Mod</span><span className="text-right">Süre</span><span className="text-right">Puan</span>
        </div>
        {rows.length === 0 && (
          <div className="p-6 text-sm text-muted text-center">
            Henüz kurtarma operasyonunu tamamlayan uzman yok. İlk sıraya yerleşmek için kasaları aç!
          </div>
        )}
        {rows.map((e, i) => (
          <div key={e.id}
            className={`grid ${cols} px-3 py-2.5 text-sm items-center border-t border-line ${e.id === currentId ? 'border-2 border-cyan1 bg-cyan1/10' : ''}`}>
            <span className="font-mono tabular-nums text-muted">{i + 1}</span>
            <span className="text-ink truncate flex items-center gap-1.5">{i === 0 && <Trophy size={14} className="text-amber1 shrink-0" />}{e.name}{e.id === currentId && <span className="text-[10px] text-cyan1">(SEN)</span>}</span>
            <span className="hidden sm:block text-xs text-muted">{e.mode === 'team' ? 'Ekip' : 'Bireysel'}</span>
            <span className="text-right font-mono tabular-nums">{fmt(e.seconds)}</span>
            <span className="text-right font-mono tabular-nums text-emerald1">{e.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
