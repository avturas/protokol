import { useRef, useState } from 'react';
import './adalar.css';

export interface SenaryoSecenek {
  metin: string;
  /** Bu seçimin puanı (ör. 0, 1, 2) */
  puan: number;
  aciklama: string;
  /** Sonraki adımın kimliği; verilmezse sıradaki adıma geçilir. "son" senaryoyu bitirir. */
  sonraki?: string;
}

export interface SenaryoAdim {
  /** Dallanma için adım kimliği (isteğe bağlı) */
  id?: string;
  metin: string;
  secenekler: SenaryoSecenek[];
}

export interface Degerlendirme {
  /** Bu metnin gösterileceği en düşük yüzde (0–100) */
  min: number;
  metin: string;
}

export interface SenaryoProps {
  baslik?: string;
  giris?: string;
  adimlar: SenaryoAdim[];
  degerlendirme?: Degerlendirme[];
}

interface Kayit {
  adim: number;
  secim: number;
}

const VARSAYILAN_DEGERLENDIRME: Degerlendirme[] = [
  { min: 85, metin: 'Protokol sorumlusu olmaya hazırsınız.' },
  { min: 60, metin: 'İyi gidiyorsunuz; birkaç noktada daha dikkatli olun.' },
  { min: 0, metin: 'Modülü bir kez daha gözden geçirip yeniden deneyin.' },
];

/** Adım adım ilerleyen, puanlı ve dallanabilen senaryo. */
export default function Senaryo({ baslik = 'Uygulama: Senaryo', giris, adimlar, degerlendirme = VARSAYILAN_DEGERLENDIRME }: SenaryoProps) {
  const [adim, setAdim] = useState<number | 'son'>(0);
  const [secim, setSecim] = useState<number | null>(null);
  const [gecmis, setGecmis] = useState<Kayit[]>([]);
  const kok = useRef<HTMLDivElement>(null);

  const puan = gecmis.reduce((t, k) => t + adimlar[k.adim].secenekler[k.secim].puan, 0);
  const enYuksek = gecmis.reduce((t, k) => t + Math.max(...adimlar[k.adim].secenekler.map((s) => s.puan)), 0);

  function devam() {
    if (adim === 'son' || secim === null) return;
    const s = adimlar[adim].secenekler[secim];
    const yeniGecmis = [...gecmis, { adim, secim }];
    setGecmis(yeniGecmis);
    setSecim(null);
    let sonraki: number | 'son';
    if (s.sonraki === 'son') sonraki = 'son';
    else if (s.sonraki) {
      const i = adimlar.findIndex((a) => a.id === s.sonraki);
      sonraki = i === -1 ? 'son' : i;
    } else sonraki = adim + 1 < adimlar.length ? adim + 1 : 'son';
    setAdim(sonraki);
    requestAnimationFrame(() => kok.current?.querySelector<HTMLElement>('.senaryo-odak')?.focus());
  }

  function bastan() {
    setAdim(0);
    setSecim(null);
    setGecmis([]);
    requestAnimationFrame(() => kok.current?.querySelector<HTMLElement>('.senaryo-odak')?.focus());
  }

  if (adim === 'son') {
    const yuzde = enYuksek ? Math.round((puan / enYuksek) * 100) : 0;
    const d = [...degerlendirme].sort((a, b) => b.min - a.min).find((x) => yuzde >= x.min);
    return (
      <div className="ada senaryo" ref={kok}>
        <h3 className="senaryo-odak" tabIndex={-1}>{baslik}: Sonuç</h3>
        <div className="geri-bildirim" data-tur={yuzde >= 85 ? 'dogru' : yuzde >= 60 ? 'kismen' : 'yanlis'} aria-live="polite">
          <strong>Puanınız: {puan} / {enYuksek} (%{yuzde})</strong>
          {d?.metin}
        </div>
        <details className="senaryo-ozet">
          <summary>Seçimlerinizi gözden geçirin</summary>
          <ol>
            {gecmis.map((k, i) => {
              const a = adimlar[k.adim];
              const s = a.secenekler[k.secim];
              const max = Math.max(...a.secenekler.map((x) => x.puan));
              return (
                <li key={i}>
                  <p>{a.metin}</p>
                  <p><strong>Seçiminiz:</strong> {s.metin} <span className="rozet">{s.puan}/{max}</span></p>
                  <p className="soluk">{s.aciklama}</p>
                </li>
              );
            })}
          </ol>
        </details>
        <button type="button" className="btn btn-ikincil" onClick={bastan}>Baştan oyna</button>
      </div>
    );
  }

  const a = adimlar[adim];
  const sec = secim === null ? null : a.secenekler[secim];
  const max = Math.max(...a.secenekler.map((s) => s.puan));

  return (
    <div className="ada senaryo" ref={kok}>
      <h3>{baslik}</h3>
      {giris && gecmis.length === 0 && <p className="yonerge">{giris}</p>}
      <p className="sayac">Adım {gecmis.length + 1} · Puan: {puan}</p>
      <p className="senaryo-metin senaryo-odak" tabIndex={-1}>{a.metin}</p>
      <div className="secenekler" role="group" aria-label="Seçenekler">
        {a.secenekler.map((s, i) => {
          const d = secim === null ? undefined : s.puan === max ? 'dogru' : i === secim ? 'yanlis' : undefined;
          return (
            <button
              key={i}
              type="button"
              className="secenek"
              data-durum={d}
              aria-pressed={secim === i}
              disabled={secim !== null}
              onClick={() => setSecim(i)}
            >
              <span className="isaret" aria-hidden="true">{d === 'dogru' ? '✓' : d === 'yanlis' ? '✗' : String.fromCharCode(65 + i)}</span>
              <span>{s.metin}</span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {sec && (
          <div className="geri-bildirim" data-tur={sec.puan === max ? 'dogru' : sec.puan > 0 ? 'kismen' : 'yanlis'}>
            <strong>{sec.puan === max ? 'En iyi seçim' : sec.puan > 0 ? 'Olabilir, ama daha iyisi var' : 'Bu riskli'} (+{sec.puan})</strong>
            {sec.aciklama}
          </div>
        )}
      </div>
      {sec && (
        <button type="button" className="btn btn-ana" onClick={devam}>
          Devam →
        </button>
      )}
    </div>
  );
}
