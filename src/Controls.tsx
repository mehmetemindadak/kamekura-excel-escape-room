import { Moon, Sun, Volume2, VolumeX } from 'lucide-react';

export type Theme = 'dark' | 'light';

export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <button onClick={onToggle} title={theme === 'dark' ? 'Gündüz Modu' : 'Gece Modu'} aria-label="Tema"
      className="w-12 h-12 md:w-9 md:h-9 shrink-0 flex items-center justify-center rounded border border-line text-muted hover:text-cyan1 hover:border-cyan1">
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export function SoundToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} title={on ? 'Sesi Kapat' : 'Sesi Aç'} aria-label="Ses"
      className="w-12 h-12 md:w-9 md:h-9 shrink-0 flex items-center justify-center rounded border border-line text-muted hover:text-cyan1 hover:border-cyan1">
      {on ? <Volume2 size={18} /> : <VolumeX size={18} />}
    </button>
  );
}
