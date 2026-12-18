import { useState } from 'react';
import { Download, Play, Check, User, Users } from 'lucide-react';
import { CaseFile } from './Shared';
import { ThemeToggle, type Theme } from './Controls';
import { FILE_NAME, FILE_URL, type Mode } from './gameLogic';

export default function Lobby({ onStart, theme, onTheme, onAdmin }: { onStart: (name: string, mode: Mode) => void; theme: Theme; onTheme: () => void; onAdmin: () => void }) {
  const [mode, setMode] = useState<Mode>('solo');
  const [name, setName] = useState('');
  const [downloaded, setDownloaded] = useState(false);
  const [err, setErr] = useState(false);

  const start = () => {
    if (!name.trim()) { setErr(true); return; }
    onStart(name.trim(), mode);
  };

  return (
    <div className="min-h-screen px-3 md:px-4 py-6 md:py-10 relative z-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-2 border border-crimson/50 bg-crimson/10 rounded px-3 py-1.5 font-mono text-[11px] md:text-xs text-crimson">
            <span className="w-2 h-2 rounded-full bg-crimson animate-pulse shrink-0" />
            DURUM: VERİTABANI KİLİTLİ // KAMEKURA YILBAŞI OPERASYONU
          </div>
          <ThemeToggle theme={theme} onToggle={onTheme} />
        </div>

        <div className="cyber bg-slate1 border border-line rounded-lg p-4 md:p-6"><CaseFile /></div>

        <div className="cyber bg-slate1 border border-line rounded-lg p-4 md:p-6 space-y-5">
          <h3 className="font-head uppercase tracking-[0.2em] text-xl text-cyan1">Katılım Formu</h3>
          <div>
            <label className="text-xs text-muted uppercase tracking-wider">Oyun Modu</label>
            <div className="mt-2 grid grid-cols-2 bg-navy border border-line rounded p-1 gap-1">
              {([['solo', 'Tek Kişilik', User], ['team', 'Ekip (2–3 Kişi)', Users]] as const).map(([k, l, Icon]) => (
                <button key={k} onClick={() => setMode(k)}
                  className={`flex items-center justify-center gap-2 min-h-12 rounded text-sm font-semibold ${mode === k ? 'bg-cyan1 text-navy' : 'text-muted hover:text-ink'}`}>
                  <Icon size={16} />{l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-muted uppercase tracking-wider">Katılımcı / Ekip Adı</label>
            <input value={name} onChange={(e) => { setName(e.target.value); setErr(false); }}
              onKeyDown={(e) => e.key === 'Enter' && start()}
              placeholder={mode === 'team' ? 'Ekip adını gir…' : 'Adını gir…'}
              className={`mt-2 w-full min-h-12 bg-navy border rounded px-3 text-ink outline-none focus:border-cyan1 ${err ? 'border-crimson' : 'border-line'}`} />
            {err && <p className="text-crimson text-xs mt-1">Ad alanı boş bırakılamaz.</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <a href={FILE_URL} download={FILE_NAME} onClick={() => setDownloaded(true)}
              className={`flex items-center justify-center gap-2 min-h-12 px-2 rounded border font-semibold text-sm text-center ${downloaded ? 'border-emerald1 text-emerald1' : 'border-cyan1 text-cyan1 hover:bg-cyan1/10'}`}>
              {downloaded ? <Check size={16} className="shrink-0" /> : <Download size={16} className="shrink-0" />}
              <span className="break-all">{downloaded ? 'İndirildi ✓' : `1. ${FILE_NAME} İndir`}</span>
            </a>
            <button onClick={start} className="flex items-center justify-center gap-2 min-h-12 px-2 rounded bg-cyan1 text-navy font-bold text-sm hover:brightness-110">
              <Play size={16} />2. Operasyonu Başlat (30:00)
            </button>
          </div>
        </div>

        <p className="text-xs text-muted border border-badgeline bg-badge/60 rounded px-3 py-2">
          İpucu: Excel formüllerini bilgisayarında çözüp şifreleri telefonundan veya bilgisayarından bu terminale girebilirsin.
        </p>
      </div>
      <button onClick={onAdmin} className="fixed bottom-2 right-3 z-20 text-[10px] text-muted opacity-20 hover:opacity-70 px-2 py-1">Yönetici</button>
    </div>
  );
}
