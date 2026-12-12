import { useRef, useState } from 'react';
import { sabitKaristir } from '../../lib/sinav';
import './adalar.css';

export interface SiralaProps {
  baslik?: string;
  soru: string;
  /** Öğeler DOĞRU sırasıyla yazılır; ekranda karıştırılmış gelir. */
  ogeler: string[];
  /** Kontrolden sonra gösterilecek açıklama */
  aciklama?: string;
}

/** Yukarı/aşağı düğmeleriyle sıralama. Sürükle-bırak yok; klavyeyle tam kullanılır. */
export default function Sirala({ baslik = 'Uygulama', soru, ogeler, aciklama }: SiralaProps) {
  const [sira, setSira] = useState<number[]>(() => sabitKaristir(ogeler));
  const [denetim, setDenetim] = useState<boolean[] | null>(null);
  const [duyuru, setDuyuru] = useState('');
  const dugmeler = useRef(new Map<string, HTMLButtonElement | null>());

  function tasi(konum: number, yon: -1 | 1) {
    const hedef = konum + yon;
    if (hedef < 0 || hedef >= sira.length) return;
    const yeni = [...sira];
    [yeni[konum], yeni[hedef]] = [yeni[hedef], yeni[konum]];
    setSira(yeni);
    setDenetim(null);
    const oge = sira[konum];
    setDuyuru(`${ogeler[oge]}, ${hedef + 1}. sıraya taşındı.`);
    // Odağı taşınan öğenin aynı yönlü düğmesinde tut; uçta ise diğer düğmeye geç.
    requestAnimationFrame(() => {
      const ayniYon = dugmeler.current.get(`${oge}:${yon}`);
      const ters = dugmeler.current.get(`${oge}:${-yon}`);
      (ayniYon && !ayniYon.disabled ? ayniYon : ters)?.focus();
    });
  }

  const dogruSayisi = denetim?.filter(Boolean).length ?? 0;
  const tamam = denetim !== null && dogruSayisi === ogeler.length;

  return (
    <div className="ada sirala">
      <h3>{baslik}</h3>
      <p className="yonerge">{soru}</p>
      <ol className="sira-liste">
        {sira.map((oge, konum) => {
          const d = denetim ? (denetim[konum] ? 'dogru' : 'yanlis') : undefined;
          return (
            <li key={oge} className="sira-oge" data-durum={d}>
              <span className="sira-no" aria-hidden="true">{konum + 1}</span>
              <span className="sira-metin">
                {ogeler[oge]}
                {d && <span className="gizli">{d === 'dogru' ? ' (doğru yerde)' : ' (yanlış yerde)'}</span>}
              </span>
              {d && <span className="sira-isaret" aria-hidden="true">{d === 'dogru' ? '✓' : '✗'}</span>}
              <span className="sira-dugmeler">
                <button
                  ref={(el) => void dugmeler.current.set(`${oge}:-1`, el)}
                  type="button"
                  className="btn btn-ikincil ok"
                  aria-label={`${ogeler[oge]}: yukarı taşı`}
                  disabled={konum === 0}
                  onClick={() => tasi(konum, -1)}
                >
                  ↑
                </button>
                <button
                  ref={(el) => void dugmeler.current.set(`${oge}:1`, el)}
                  type="button"
                  className="btn btn-ikincil ok"
                  aria-label={`${ogeler[oge]}: aşağı taşı`}
                  disabled={konum === sira.length - 1}
                  onClick={() => tasi(konum, 1)}
                >
                  ↓
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <div className="satir">
        <button
          type="button"
          className="btn btn-ana"
          onClick={() => {
            const d = sira.map((oge, konum) => oge === konum);
            setDenetim(d);
            const n = d.filter(Boolean).length;
            setDuyuru(n === ogeler.length ? 'Sıralama doğru.' : `${ogeler.length} öğeden ${n} tanesi doğru yerde.`);
          }}
        >
          Kontrol et
        </button>
        {denetim && !tamam && (
          <button
            type="button"
            className="btn btn-sade"
            onClick={() => {
              setSira(ogeler.map((_, i) => i));
              setDenetim(ogeler.map(() => true));
              setDuyuru('Doğru sıra gösteriliyor.');
            }}
          >
            Doğru sırayı göster
          </button>
        )}
      </div>
      <div aria-live="polite">
        <span className="gizli">{duyuru}</span>
        {denetim && (
          <div className="geri-bildirim" data-tur={tamam ? 'dogru' : dogruSayisi ? 'kismen' : 'yanlis'}>
            <strong>{tamam ? 'Doğru sıra!' : `${ogeler.length} öğeden ${dogruSayisi} tanesi doğru yerde.`}</strong>
            {tamam ? aciklama : 'Yanlış yerdekileri yukarı/aşağı taşıyıp yeniden deneyin.'}
          </div>
        )}
      </div>
    </div>
  );
}
