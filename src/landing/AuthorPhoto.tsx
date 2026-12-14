// Fotka autora: zobrazení v sekci O nás a editor (výběr, posun, přiblížení v kruhu) ve Správě blogu.
import { useRef, useState, type PointerEvent } from 'react';
import { t } from '../lib/i18n';
import { authorPhotoUrl, saveAuthorPhoto } from './blog';

/** Kulatá fotka autora, dokud žádná není, ukáže se místo pro ni. */
export function AuthorPhoto() {
  const [failed, setFailed] = useState(false);
  const url = authorPhotoUrl();
  if (!url || failed) return <div className="lp-photo" aria-label={t('Místo pro fotku', 'Photo placeholder')}>{t('Fotka autora', 'Author photo')}</div>;
  return <img className="lp-photo lp-photo-img" src={url} alt="Petr Baťa" onError={() => setFailed(true)} />;
}

const D = 240; // velikost kruhu v editoru (px)
const OUT = 600; // velikost uložené fotky (px)

export function AuthorPhotoEditor() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const base = img ? D / Math.min(img.naturalWidth, img.naturalHeight) : 1; // fotka vyplní kruh
  const w = img ? img.naturalWidth * base * zoom : 0;
  const h = img ? img.naturalHeight * base * zoom : 0;
  const clamp = (p: { x: number; y: number }) => ({ x: Math.min(0, Math.max(D - w, p.x)), y: Math.min(0, Math.max(D - h, p.y)) });

  const pick = (file?: File) => {
    if (!file) return;
    const i = new Image();
    i.onload = () => {
      const b = D / Math.min(i.naturalWidth, i.naturalHeight);
      setImg(i); setZoom(1); setMsg('');
      setPos({ x: (D - i.naturalWidth * b) / 2, y: (D - i.naturalHeight * b) / 2 });
    };
    i.src = URL.createObjectURL(file);
  };
  const setZoomKeepCenter = (z: number) => {
    if (!img) return;
    const c = D / 2, k = z / zoom;
    setZoom(z);
    setPos((p) => {
      const nw = img.naturalWidth * base * z, nh = img.naturalHeight * base * z;
      const n = { x: c - (c - p.x) * k, y: c - (c - p.y) * k };
      return { x: Math.min(0, Math.max(D - nw, n.x)), y: Math.min(0, Math.max(D - nh, n.y)) };
    });
  };
  const down = (e: PointerEvent) => { (e.target as Element).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }; };
  const move = (e: PointerEvent) => { const d = drag.current; if (d) setPos(clamp({ x: d.px + e.clientX - d.x, y: d.py + e.clientY - d.y })); };
  const save = async () => {
    if (!img) return;
    const c = document.createElement('canvas'); c.width = c.height = OUT;
    const f = OUT / D;
    c.getContext('2d')!.drawImage(img, pos.x * f, pos.y * f, w * f, h * f);
    setBusy(true);
    try { await saveAuthorPhoto(c); setImg(null); setMsg(t('Fotka uložena. Na webu se ukáže do minuty.', 'Photo saved. It will show on the site within a minute.')); }
    catch { setMsg(t('Fotku se nepodařilo uložit.', 'Could not save the photo.')); }
    finally { setBusy(false); }
  };

  return (
    <div className="lp-form lp-pw">
      <h3>{t('Fotka autora', 'Author photo')}</h3>
      {img ? (
        <>
          <p className="lp-note">{t('Posuňte fotku prstem a velikost upravte posuvníkem.', 'Drag the photo and adjust the size with the slider.')}</p>
          <div className="lp-crop" style={{ width: D, height: D }} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
            <img src={img.src} alt="" draggable={false} style={{ width: w, height: h, transform: `translate(${pos.x}px, ${pos.y}px)` }} />
          </div>
          <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoomKeepCenter(Number(e.target.value))} aria-label={t('Přiblížení', 'Zoom')} />
          <div className="lp-row">
            <button type="button" className="lp-btn primary" disabled={busy} onClick={save}>{busy ? t('Ukládám…', 'Saving…') : t('Uložit fotku', 'Save photo')}</button>
            <button type="button" className="lp-btn ghost" onClick={() => setImg(null)}>{t('Zrušit', 'Cancel')}</button>
          </div>
        </>
      ) : (
        <div className="lp-row">
          <AuthorPhoto />
          <label className="lp-btn ghost lp-upload">{t('Vybrat fotku', 'Choose photo')}
            <input type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </div>
      )}
      {msg && <p className="lp-ok">{msg}</p>}
    </div>
  );
}
