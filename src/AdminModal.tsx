import { useState } from 'react';
import { Modal } from './Shared';
import { ADMIN_PIN } from './gameLogic';

export default function AdminModal({ onClose, onClearBoard, onResetAll }: { onClose: () => void; onClearBoard: () => Promise<void>; onResetAll: () => Promise<void> }) {
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const check = () => {
    if (pin === ADMIN_PIN) { setOk(true); setErr(false); } else { setErr(true); setPin(''); }
  };
  const btn = 'w-full min-h-12 rounded border font-semibold text-sm px-3';

  return (
    <Modal title="Yönetici Kontrolü" onClose={onClose}>
      {!ok ? (
        <div className="space-y-3">
          <label className="text-xs text-muted uppercase tracking-wider">Yönetici PIN</label>
          <input type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setErr(false); }}
            onKeyDown={(e) => e.key === 'Enter' && check()} placeholder="••••"
            className={`w-full min-h-12 bg-navy border-2 rounded px-3 text-center font-mono tabular-nums text-xl tracking-[0.4em] text-ink outline-none focus:border-cyan1 ${err ? 'border-crimson' : 'border-line'}`} />
          {err && <p className="text-crimson text-xs">PIN hatalı.</p>}
          <button onClick={check} className={`${btn} bg-cyan1 border-cyan1 text-navy`}>Doğrula</button>
        </div>
      ) : done ? (
        <p className="text-emerald1 font-semibold text-sm">✓ {done}</p>
      ) : (
        <div className="space-y-3">
          <button onClick={async () => {
            try { await onClearBoard(); setDone('Liderlik tablosu başarıyla temizlendi'); }
            catch { setDone('Hata: Veritabanı temizlenemedi (bağlantı veya Firebase kuralları kontrol edilsin). Yerel yedek temizlendi.'); }
          }}
            className={`${btn} border-amber1 text-amber1 hover:bg-amber1/10`}>🗑️ Liderlik Tablosunu Temizle</button>
          <button onClick={async () => {
            if (window.confirm('Aktif oturum ve liderlik tablosu silinecek. Emin misin?')) {
              try { await onResetAll(); } catch { /* local reset already done */ }
              onClose();
            }
          }} className={`${btn} border-crimson text-crimson hover:bg-crimson/10`}>🔄 Tüm Oturumu ve Tabloyu Sıfırla</button>
        </div>
      )}
    </Modal>
  );
}
