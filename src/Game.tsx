import { useEffect, useRef, useState } from 'react';
import { Download, FileText, Trophy, RotateCcw, Check, Lock, KeyRound, Lightbulb, AlertTriangle, Unlock, Hexagon } from 'lucide-react';
import { ROOMS } from './data/roomsConfig';
import { CaseFile, LiveLeaderboard, Modal, Rich } from './Shared';
import { SoundToggle, ThemeToggle, type Theme } from './Controls';
import { playErrorSound, playUnlockSound } from './utils/soundEffects';
import { FILE_NAME, FILE_URL, baseScore, checkAnswer, fmt, hintCost, TOTAL_SECONDS, type Session } from './gameLogic';

interface Props {
  session: Session;
  elapsed: number;
  theme: Theme;
  onTheme: () => void;
  sound: boolean;
  onSound: () => void;
  onChange: (s: Session) => void;
  onFinish: (s: Session) => void;
  onReset: () => void;
  onAdmin: () => void;
}

const CELL_NAMES = ['ODA_01!E361', 'ODA_02!J142', 'ODA_03!K2', 'ODA_04!J362', 'ODA_05!J363', 'ODA_06!K364'];

const btnBase = 'min-h-12 md:min-h-0 flex items-center justify-center gap-1.5 px-2.5 md:py-1.5 rounded border border-line text-xs text-muted hover:text-ink hover:border-cyan1';

export default function Game({ session, elapsed, theme, onTheme, sound, onSound, onChange, onFinish, onReset, onAdmin }: Props) {
  const taps = useRef({ n: 0, t: 0 });
  const logoTap = () => {
    const now = Date.now();
    taps.current.n = now - taps.current.t < 2000 ? taps.current.n + 1 : 1;
    taps.current.t = now;
    if (taps.current.n >= 5) { taps.current.n = 0; onAdmin(); }
  };
  const [input, setInput] = useState('');
  const [shake, setShake] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [modal, setModal] = useState<'case' | 'board' | null>(null);
  const [confirmHint, setConfirmHint] = useState<number | null>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  const idx = session.room;
  const room = ROOMS[idx];
  const remaining = TOTAL_SECONDS - elapsed;
  const over = remaining <= 0;
  const timerColor = over ? 'text-crimson' : remaining <= 300 ? 'text-amber1' : 'text-ink';
  const timerText = over ? `+${fmt(-remaining)}` : fmt(remaining);
  const opened = session.hints[idx] ?? [];

  useEffect(() => {
    stepRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [idx]);

  const submit = () => {
    if (success || !input.trim()) return;
    const res = checkAnswer(idx, input);
    if (res.ok) {
      playUnlockSound(); // final room's victory sound plays with the fireworks on the Final screen
      setSuccess(true);
      setMsg(null);
      setTimeout(() => {
        const next: Session = { ...session, room: idx + 1 };
        setSuccess(false);
        setInput('');
        setMsg(null);
        setConfirmHint(null);
        if (idx + 1 >= ROOMS.length) onFinish(next);
        else onChange(next);
      }, 1000);
    } else {
      playErrorSound();
      const w = (session.wrong[idx] ?? 0) + 1;
      onChange({ ...session, wrong: { ...session.wrong, [idx]: w }, penalty: session.penalty + (w > 3 ? 10 : 0) });
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setMsg(res.trap ?? 'Erişim reddedildi. Şifre hatalı — Excel çıktını tekrar kontrol et.');
    }
  };

  const openHint = (n: 1 | 2) => {
    if (opened.includes(n)) return;
    onChange({ ...session, hints: { ...session.hints, [idx]: [...opened, n] }, penalty: session.penalty + hintCost(n) });
    setConfirmHint(null);
  };

  const score = (
    <span className="font-mono tabular-nums text-sm text-emerald1 font-bold">{baseScore(session)} PUAN</span>
  );
  const caseBtn = (
    <button onClick={() => setModal('case')} className={btnBase}><FileText size={16} /><span className="md:hidden xl:inline">Vaka Dosyası</span></button>
  );
  const dlBtn = (
    <a href={FILE_URL} download={FILE_NAME} className={btnBase}><Download size={16} /><span className="md:hidden xl:inline">Excel İndir</span></a>
  );
  const boardBtn = (
    <button onClick={() => setModal('board')} className={btnBase}><Trophy size={16} /><span className="md:hidden xl:inline">Liderlik Tablosu</span></button>
  );
  const resetBtn = (
    <button title="Sıfırla" aria-label="Sıfırla"
      onClick={() => window.confirm('Oturum sıfırlanacak ve yeni oturum başlatılacak. Emin misin?') && onReset()}
      className="w-12 h-12 md:w-9 md:h-9 shrink-0 flex items-center justify-center rounded border border-line text-muted hover:text-crimson hover:border-crimson"><RotateCcw size={16} /></button>
  );

  return (
    <div className="min-h-screen relative z-10">
      <div className="sticky top-0 z-40">
        <header className="bg-slate1 border-b border-line">
          <div className="px-3 md:px-4 h-16 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0 cursor-pointer select-none" onClick={logoTap}>
              <Hexagon className="text-cyan1 shrink-0" size={26} />
              <div className="min-w-0 hidden sm:block">
                <div className="font-head uppercase tracking-[0.2em] text-lg leading-none text-ink">Kamekura</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted truncate max-w-[120px]">{session.name}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-badge text-badgetxt border border-badgeline">{session.mode === 'team' ? 'EKİP' : 'BİREYSEL'}</span>
                </div>
              </div>
            </div>
            <div className={`font-mono tabular-nums text-3xl md:text-4xl font-bold ${timerColor}`}>{timerText}</div>
            <div className="flex items-center gap-1.5 md:gap-2">
              <div className="hidden md:flex items-center gap-2">{score}{caseBtn}{dlBtn}{boardBtn}</div>
              <ThemeToggle theme={theme} onToggle={onTheme} />
              <SoundToggle on={sound} onToggle={onSound} />
              {resetBtn}
            </div>
          </div>
          <div className="md:hidden grid grid-cols-[auto_1fr_1fr_1fr] gap-1.5 px-3 pb-2 items-center">
            <div className="pr-1">{score}</div>{caseBtn}{dlBtn}{boardBtn}
          </div>
        </header>
        {over && (
          <div className="bg-crimson/15 backdrop-blur border-y-2 border-amber1 text-amber1 text-xs md:text-sm font-semibold px-4 py-2 text-center">
            ⚠️ Hedef 30 dakika doldu! Veritabanı kritik eşikte — oyunu tamamlamak için acele etmen gerekiyor!
          </div>
        )}
      </div>

      <main className="max-w-7xl mx-auto px-3 md:px-4 py-5 md:py-6 space-y-5 md:space-y-6">
        <div className="sm:hidden text-xs text-muted flex items-center gap-2">
          <span>OPERATÖR: <b className="text-ink">{session.name}</b></span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-badge text-badgetxt border border-badgeline">{session.mode === 'team' ? 'EKİP' : 'BİREYSEL'}</span>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-[11px] font-mono tabular-nums text-muted">
            <span>KASA İLERLEMESİ</span><span className="text-cyan1">{idx}/6 · %{Math.round((idx / 6) * 100)}</span>
          </div>
          <div className="h-2 rounded-full bg-slate2 border border-line overflow-hidden">
            <div className="h-full bg-cyan1 transition-all duration-700" style={{ width: `${((idx + (success ? 1 : 0)) / 6) * 100}%` }} />
          </div>
        </div>

        {/* Stepper */}
        <div className="flex md:grid md:grid-cols-6 gap-2 overflow-x-auto md:overflow-visible pb-1 -mx-3 px-3 md:mx-0 md:px-0">
          {ROOMS.map((r, i) => {
            const done = i < idx, active = i === idx;
            return (
              <div key={r.id} ref={(el) => { stepRefs.current[i] = el; }}
                className={`min-w-[150px] md:min-w-0 shrink-0 md:shrink rounded border px-3 py-2 flex items-center gap-2 bg-slate1 ${done ? 'border-emerald1 bg-emerald1/10' : active ? 'border-cyan1 shadow-[0_0_12px_rgb(var(--c-accent)/0.3)]' : 'border-line opacity-60'}`}>
                <span className={done ? 'text-emerald1' : active ? 'text-cyan1' : 'text-muted'}>
                  {done ? <Check size={16} /> : active ? <KeyRound size={16} /> : <Lock size={16} />}
                </span>
                <div className="leading-tight">
                  <div className="font-mono tabular-nums text-[10px] text-muted">{String(r.id).padStart(2, '0')}</div>
                  <div className={`font-head uppercase tracking-[0.12em] text-sm ${active ? 'text-cyan1' : done ? 'text-emerald1' : 'text-muted'}`}>{r.name}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-[65fr_35fr] gap-5 md:gap-6">
          <section className="cyber bg-slate1 border border-line rounded-lg p-4 md:p-6 space-y-5 min-w-0">
            <div>
              <div className="font-mono tabular-nums text-xs text-cyan1">ODA {String(room.id).padStart(2, '0')} / 06</div>
              <h2 className="font-head uppercase tracking-[0.18em] text-3xl text-ink">{room.name}</h2>
              <p className="font-body text-sm text-muted italic mt-2 border-l-2 border-cyan1 pl-3">{room.story}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {room.badges.map((b) => (
                <span key={b} className="font-mono tabular-nums text-xs bg-badge text-badgetxt border border-badgeline px-2 py-1 rounded">{b}</span>
              ))}
            </div>
            <ol className="space-y-3">
              {room.steps.map((s, i) => (
                <li key={i} className="flex gap-3 font-body text-sm text-ink/80 leading-relaxed">
                  <span className="font-mono tabular-nums shrink-0 w-6 h-6 rounded bg-badge text-badgetxt text-xs flex items-center justify-center font-bold">{i + 1}</span>
                  <div className="min-w-0 break-words"><Rich text={s} /></div>
                </li>
              ))}
            </ol>
          </section>

          <aside className="space-y-4 min-w-0">
            <div className={`cyber bg-slate1 border rounded-lg p-4 md:p-5 space-y-4 ${success ? 'border-emerald1' : 'border-line'}`}>
              <div className="flex items-center justify-between">
                <div className="font-head uppercase tracking-[0.2em] text-lg text-cyan1">Kilit Açma Konsolu</div>
                <span key={success ? 'u' : 'l'} className={success ? 'text-emerald1 animate-unlock' : 'text-muted'}>
                  {success ? <Unlock size={22} /> : <Lock size={22} />}
                </span>
              </div>
              <div className={`flex items-stretch rounded border-2 overflow-hidden bg-navy ${shake ? 'animate-shake border-crimson' : success ? 'border-emerald1' : 'border-line focus-within:border-cyan1'}`}>
                <div className="hidden min-[400px]:flex items-center px-2 bg-slate2 border-r border-line font-mono tabular-nums text-[11px] text-muted whitespace-nowrap">{CELL_NAMES[idx]}</div>
                <div className="flex items-center px-2.5 bg-slate2 border-r border-line font-serif italic font-bold text-cyan1">fx</div>
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()}
                  disabled={success} placeholder="ŞİFRE" spellCheck={false} autoComplete="off" autoCapitalize="off"
                  inputMode={room.type === 'numeric' ? 'numeric' : 'text'}
                  className={`min-w-0 flex-1 min-h-14 bg-transparent px-3 font-mono tabular-nums text-xl tracking-widest outline-none ${success ? 'text-emerald1' : 'text-ink'}`} />
              </div>
              <div className="min-[400px]:hidden font-mono tabular-nums text-[11px] text-muted">Hücre: {CELL_NAMES[idx]}</div>
              <button onClick={submit} disabled={success}
                className={`w-full min-h-12 rounded font-bold text-sm flex items-center justify-center gap-2 ${success ? 'bg-emerald1 text-navy' : 'bg-cyan1 text-navy hover:brightness-110'}`}>
                {success ? <><Unlock size={16} />KİLİT AÇILDI</> : <><KeyRound size={16} />KİLİDİ AÇ</>}
              </button>
              {success && <p className="text-emerald1 text-sm font-semibold">✓ Erişim onaylandı. Sonraki odaya geçiliyor…</p>}
              {msg && !success && (
                <div className="flex gap-2 bg-crimson/10 border border-crimson/50 rounded p-3 text-sm text-crimson">
                  <AlertTriangle size={16} className="shrink-0 mt-0.5" /><span>{msg}</span>
                </div>
              )}
              <div className="text-[11px] text-muted font-mono tabular-nums">Hatalı deneme (bu oda): {session.wrong[idx] ?? 0} · ilk 3 ücretsiz</div>
            </div>

            <div className="space-y-3">
              {([1, 2] as const).map((n) => {
                const isOpen = opened.includes(n);
                return (
                  <div key={n} className="bg-slate1 border border-amber1/40 rounded-lg p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-amber1 font-semibold text-sm"><Lightbulb size={16} />{n}. İpucu (-{hintCost(n)} Puan)</span>
                      {!isOpen && confirmHint !== n && (
                        <button onClick={() => setConfirmHint(n)} className="min-h-12 md:min-h-0 text-xs px-4 md:px-2.5 md:py-1 rounded border border-amber1 text-amber1 hover:bg-amber1/10">Aç</button>
                      )}
                    </div>
                    {!isOpen && confirmHint === n && (
                      <div className="mt-3 text-sm">
                        <p className="text-amber1">Emin misin? Puan düşülecek (-{hintCost(n)}).</p>
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => openHint(n)} className="min-h-12 md:min-h-0 px-4 md:px-3 md:py-1 rounded bg-amber1 text-navy text-xs font-bold">Evet, aç</button>
                          <button onClick={() => setConfirmHint(null)} className="min-h-12 md:min-h-0 px-4 md:px-3 md:py-1 rounded border border-line text-muted text-xs">Vazgeç</button>
                        </div>
                      </div>
                    )}
                    {isOpen && <p className="mt-3 font-body text-sm text-ink/80 leading-relaxed break-words">{room.hints[n - 1]}</p>}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </main>

      {modal === 'case' && <Modal title="Vaka Dosyası" onClose={() => setModal(null)}><CaseFile /></Modal>}
      {modal === 'board' && <Modal title="Liderlik Tablosu" onClose={() => setModal(null)} wide><LiveLeaderboard /></Modal>}
    </div>
  );
}
