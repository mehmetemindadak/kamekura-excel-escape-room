import { useMemo } from 'react';

const COLS = 'ABCDEFGHIJK'.split('');

export default function ExcelBackground() {
  const cells = useMemo(
    () =>
      Array.from({ length: 4 }, () => ({
        c: 1 + Math.floor(Math.random() * 18),
        r: 2 + Math.floor(Math.random() * 22),
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none">
      <div className="xl-grid" />
      <div className="hidden md:block fixed inset-0 z-0 pointer-events-none overflow-hidden text-cyan1 font-mono text-[11px] select-none">
        <div className="absolute top-0 left-0 right-0 h-7 flex pl-10 opacity-[0.18] border-b border-cyan1/30">
          {COLS.map((l) => (
            <div key={l} className="w-16 shrink-0 flex items-center justify-center border-r border-cyan1/30">{l}</div>
          ))}
        </div>
        <div className="absolute top-7 left-0 bottom-0 w-10 opacity-[0.18] border-r border-cyan1/30">
          {Array.from({ length: 25 }, (_, i) => (
            <div key={i} className="h-7 flex items-center justify-center border-b border-cyan1/30">{i + 1}</div>
          ))}
        </div>
        {cells.map((x, i) => (
          <div key={i} className="absolute opacity-40" style={{ left: 40 + x.c * 64, top: 28 + x.r * 28, width: 64, height: 28, border: '1px solid #10B981' }} />
        ))}
      </div>
    </div>
  );
}
