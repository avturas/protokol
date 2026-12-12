import { useState } from 'react';
import './adalar.css';

export type Koltuk = 'on-sag' | 'arka-sol' | 'arka-orta' | 'arka-sag';

const KOLTUK_ADI: Record<Koltuk, string> = {
  'on-sag': 'Ön sağ',
  'arka-sol': 'Arka sol',
  'arka-orta': 'Arka orta',
  'arka-sag': 'Arka sağ',
};

export interface AracSenaryosu {
  soru: string;
  /** Sürücü koltuğunda kim var: ör. "Şoför" ya da "Siz" */
  surucu: string;
  dogru: Koltuk;
  aciklama: string;
  /** Araçta zaten oturan biri varsa: koltuk ve kısa ad */
  dolu?: { koltuk: Koltuk; ad: string }[];
}

export interface AracKoltuguProps {
  baslik?: string;
  senaryolar: AracSenaryosu[];
}

/** Kuşbakışı araç: ön üstte, sürücü solda (Türkiye). Koltuğa tıklanarak seçilir. */
export default function AracKoltugu({ baslik = 'Uygulama: Araçta kim nereye?', senaryolar }: AracKoltuguProps) {
  const [no, setNo] = useState(0);
  const [secim, setSecim] = useState<Koltuk | null>(null);
  const s = senaryolar[no];
  const doluMu = (k: Koltuk) => s.dolu?.find((d) => d.koltuk === k);

  const koltuk = (k: Koltuk) => {
    const dolu = doluMu(k);
    const d = secim === null ? undefined : k === s.dogru ? 'dogru' : k === secim ? 'yanlis' : undefined;
    return (
      <button
        type="button"
        className={`arac-koltuk ${k}`}
        data-durum={d}
        aria-pressed={secim === k}
        disabled={secim !== null || !!dolu}
        onClick={() => setSecim(k)}
        aria-label={`${KOLTUK_ADI[k]}${dolu ? `, dolu: ${dolu.ad}` : ''}${d === 'dogru' ? ', doğru koltuk' : d === 'yanlis' ? ', yanlış' : ''}`}
      >
        <span aria-hidden="true">{dolu ? dolu.ad : KOLTUK_ADI[k]}</span>
        {d && <span className="koltuk-isaret" aria-hidden="true">{d === 'dogru' ? '✓' : '✗'}</span>}
      </button>
    );
  };

  return (
    <div className="ada arac">
      <h3>{baslik}</h3>
      <p className="sayac">Senaryo {no + 1} / {senaryolar.length}</p>
      <p className="arac-soru"><strong>{s.soru}</strong></p>
      <div className="arac-cizim" role="group" aria-label="Kuşbakışı araç; ön taraf yukarıda, sürücü solda">
        <span className="arac-on" aria-hidden="true">ÖN ▲</span>
        <div className="arac-govde">
          <div className="arac-sira">
            <div className="arac-koltuk surucu" aria-label={`Sürücü koltuğu (ön sol): ${s.surucu}`} role="img">
              <span aria-hidden="true">🛞 {s.surucu}</span>
            </div>
            {koltuk('on-sag')}
          </div>
          <div className="arac-sira arka">
            {koltuk('arka-sol')}
            {koltuk('arka-orta')}
            {koltuk('arka-sag')}
          </div>
        </div>
        <span className="arac-arka" aria-hidden="true">ARKA</span>
      </div>
      <div aria-live="polite">
        {secim && (
          <div className="geri-bildirim" data-tur={secim === s.dogru ? 'dogru' : 'yanlis'}>
            <strong>{secim === s.dogru ? 'Doğru!' : `Doğrusu: ${KOLTUK_ADI[s.dogru]}.`}</strong>
            {s.aciklama}
          </div>
        )}
      </div>
      <div className="satir">
        {secim && (
          <button type="button" className="btn btn-sade" onClick={() => setSecim(null)}>
            Tekrar dene
          </button>
        )}
        {secim && no < senaryolar.length - 1 && (
          <button type="button" className="btn btn-ikincil" onClick={() => { setNo(no + 1); setSecim(null); }}>
            Sonraki senaryo →
          </button>
        )}
        {secim && no === senaryolar.length - 1 && senaryolar.length > 1 && (
          <button type="button" className="btn btn-sade" onClick={() => { setNo(0); setSecim(null); }}>
            Baştan başla
          </button>
        )}
      </div>
    </div>
  );
}
