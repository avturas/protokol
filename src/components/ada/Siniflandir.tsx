import { useState } from 'react';
import './adalar.css';

export interface SiniflandirOge {
  metin: string;
  /** Doğru kategorinin adı (kategoriler listesindekiyle birebir aynı) */
  dogru: string;
  aciklama: string;
}

export interface SiniflandirProps {
  baslik?: string;
  soru: string;
  kategoriler: string[];
  ogeler: SiniflandirOge[];
}

/** Her öğe için kategorilerden birini seçtirir, anında geri bildirim verir. */
export default function Siniflandir({ baslik = 'Uygulama', soru, kategoriler, ogeler }: SiniflandirProps) {
  const [cevap, setCevap] = useState<(string | null)[]>(() => ogeler.map(() => null));
  const yanitlanan = cevap.filter((c) => c !== null).length;
  const dogru = cevap.filter((c, i) => c === ogeler[i].dogru).length;
  const bitti = yanitlanan === ogeler.length;

  return (
    <div className="ada siniflandir">
      <h3>{baslik}</h3>
      <p className="yonerge">{soru}</p>
      <p className="sayac" aria-live="polite">
        {yanitlanan} / {ogeler.length} yanıtlandı · {dogru} doğru
      </p>
      <ol className="ogeler">
        {ogeler.map((o, i) => {
          const c = cevap[i];
          const tur = c === null ? undefined : c === o.dogru ? 'dogru' : 'yanlis';
          return (
            <li key={i} className="oge" data-durum={tur}>
              <p className="oge-metin">{o.metin}</p>
              <div className="satir" role="group" aria-label={`${o.metin}: kategori seçin`}>
                {kategoriler.map((k) => {
                  const d = c === null ? undefined : k === o.dogru ? 'dogru' : k === c ? 'yanlis' : undefined;
                  return (
                    <button
                      key={k}
                      type="button"
                      className="secenek kategori"
                      data-durum={d}
                      aria-pressed={c === k}
                      disabled={c !== null}
                      onClick={() => setCevap(cevap.map((x, j) => (j === i ? k : x)))}
                    >
                      {d === 'dogru' && <span className="isaret" aria-hidden="true">✓</span>}
                      {d === 'yanlis' && <span className="isaret" aria-hidden="true">✗</span>}
                      {k}
                    </button>
                  );
                })}
              </div>
              {tur && (
                <div className="geri-bildirim" data-tur={tur} aria-live="polite">
                  <strong>{tur === 'dogru' ? 'Doğru.' : `Doğrusu: ${o.dogru}.`}</strong>
                  {o.aciklama}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {bitti && (
        <div className="geri-bildirim" data-tur={dogru === ogeler.length ? 'dogru' : 'kismen'}>
          <strong>
            Sonuç: {ogeler.length} öğeden {dogru} tanesi doğru.
          </strong>
          {dogru === ogeler.length ? 'Hepsini bildiniz.' : 'Yanlışların açıklamalarına bir kez daha göz atın.'}
        </div>
      )}
      {yanitlanan > 0 && (
        <button type="button" className="btn btn-sade" onClick={() => setCevap(ogeler.map(() => null))}>
          Baştan çöz
        </button>
      )}
    </div>
  );
}
