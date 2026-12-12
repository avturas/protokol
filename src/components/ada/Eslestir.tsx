import { useId, useState } from 'react';
import { sabitKaristir } from '../../lib/sinav';
import './adalar.css';

export interface EslestirCift {
  /** Sol taraf: durum, terim ya da kişi */
  sol: string;
  /** Sağ taraf: doğru karşılık */
  sag: string;
  /** Kontrolden sonra gösterilecek kısa açıklama (isteğe bağlı) */
  aciklama?: string;
}

export interface EslestirProps {
  baslik?: string;
  soru: string;
  ciftler: EslestirCift[];
}

/** Her satır için açılır listeden doğru karşılığı seçtirir. */
export default function Eslestir({ baslik = 'Uygulama', soru, ciftler }: EslestirProps) {
  const id = useId();
  const secenekSirasi = sabitKaristir(ciftler.map((c) => c.sag));
  const [secim, setSecim] = useState<string[]>(() => ciftler.map(() => ''));
  const [denetim, setDenetim] = useState<boolean[] | null>(null);
  const dogru = denetim?.filter(Boolean).length ?? 0;
  const tamam = denetim !== null && dogru === ciftler.length;

  return (
    <div className="ada eslestir">
      <h3>{baslik}</h3>
      <p className="yonerge">{soru}</p>
      <ul className="eslestir-liste">
        {ciftler.map((c, i) => {
          const d = denetim ? (denetim[i] ? 'dogru' : 'yanlis') : undefined;
          return (
            <li key={i} className="eslestir-satir" data-durum={d}>
              <label htmlFor={`${id}-${i}`} className="eslestir-sol">{c.sol}</label>
              <select
                id={`${id}-${i}`}
                value={secim[i]}
                aria-invalid={d === 'yanlis' || undefined}
                onChange={(e) => {
                  setSecim(secim.map((s, j) => (j === i ? e.target.value : s)));
                  setDenetim(null);
                }}
              >
                <option value="">Seçin…</option>
                {secenekSirasi.map((k) => (
                  <option key={k} value={ciftler[k].sag}>
                    {ciftler[k].sag}
                  </option>
                ))}
              </select>
              {d && (
                <p className="eslestir-not">
                  <span aria-hidden="true">{d === 'dogru' ? '✓ ' : '✗ '}</span>
                  {d === 'dogru' ? 'Doğru.' : `Doğrusu: ${c.sag}.`} {c.aciklama}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className="btn btn-ana"
        disabled={secim.some((s) => !s)}
        onClick={() => setDenetim(secim.map((s, i) => s === ciftler[i].sag))}
      >
        Kontrol et
      </button>
      <div aria-live="polite">
        {denetim && (
          <div className="geri-bildirim" data-tur={tamam ? 'dogru' : dogru ? 'kismen' : 'yanlis'}>
            <strong>{tamam ? 'Hepsi doğru!' : `${ciftler.length} eşleşmeden ${dogru} tanesi doğru.`}</strong>
            {!tamam && 'Yanlış olanları düzeltip yeniden kontrol edebilirsiniz.'}
          </div>
        )}
      </div>
    </div>
  );
}
