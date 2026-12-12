import { useId, useState } from 'react';
import { Sahne, SAHNE_ACIKLAMA, type SahneAdi } from './sahneler';
import './adalar.css';

export interface TikSecSecenek {
  /** Bölgenin üzerinde yazacak kısa metin (ör. "Sizin solunuz") */
  etiket: string;
  dogru: boolean;
  /** Bu bölge seçildiğinde gösterilecek açıklama */
  aciklama: string;
}

export interface TikSecProps {
  baslik?: string;
  soru: string;
  sahne: SahneAdi;
  /** Tam iki seçenek: [izleyicinin solundaki bölge, izleyicinin sağındaki bölge] */
  secenekler: [TikSecSecenek, TikSecSecenek];
}

/** İki bölgeli görsel seçim: görselin sol ya da sağ yarısına tıklanır. */
export default function TikSec({ baslik = 'Uygulama', soru, sahne, secenekler }: TikSecProps) {
  const [secim, setSecim] = useState<number | null>(null);
  const id = useId();
  const sec = secim === null ? null : secenekler[secim];

  return (
    <div className="ada tik-sec">
      <h3 id={`${id}-b`}>{baslik}</h3>
      <p className="yonerge" id={`${id}-s`}>{soru}</p>
      <div className="tik-alan" role="group" aria-labelledby={`${id}-s`}>
        <Sahne ad={sahne} />
        <span className="gizli">{SAHNE_ACIKLAMA[sahne]}</span>
        {secenekler.map((s, i) => {
          const durum = secim === null ? undefined : s.dogru ? 'dogru' : secim === i ? 'yanlis' : undefined;
          return (
            <button
              key={i}
              type="button"
              className={`tik-bolge ${i === 0 ? 'sol' : 'sag'}`}
              data-durum={durum}
              aria-pressed={secim === i}
              disabled={secim !== null}
              onClick={() => setSecim(i)}
            >
              <span className="tik-etiket">
                {durum === 'dogru' && <span aria-hidden="true">✓ </span>}
                {durum === 'yanlis' && <span aria-hidden="true">✗ </span>}
                {s.etiket}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {sec && (
          <div className="geri-bildirim" data-tur={sec.dogru ? 'dogru' : 'yanlis'}>
            <strong>{sec.dogru ? 'Doğru!' : 'Tam değil.'}</strong>
            {sec.aciklama}
            {!sec.dogru && (
              <p className="ek">
                <strong>Doğrusu:</strong> {secenekler.find((x) => x.dogru)?.aciklama}
              </p>
            )}
          </div>
        )}
      </div>
      {secim !== null && (
        <button type="button" className="btn btn-sade" onClick={() => setSecim(null)}>
          Tekrar dene
        </button>
      )}
    </div>
  );
}
