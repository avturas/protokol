import { useEffect, useMemo, useRef, useState } from 'react';
import { MODUL_GECME_ORANI, gerekenDogru, puanla, type Soru } from '../../lib/puanlama';
import { kalanModuller, modulKaydi, quizKaydet, type ModulKaydi } from '../../lib/depo';
import { sabitSikKaristir } from '../../lib/sinav';
import './adalar.css';

export interface MiniSinavProps {
  /** "<kurs>/<modul>" */
  anahtar: string;
  sorular: Soru[];
  sonraki?: { url: string; baslik: string };
  /** Final sınavı bağlantısı; yalnızca `modulIdleri`nin hepsi tamamlanınca gösterilir. */
  final: { url: string; kursUrl: string; modulIdleri: string[] };
}

/** Modül sonu mini sınavı: anında geri bildirim, en iyi puan saklanır. */
export default function MiniSinav({ anahtar, sorular: hamSorular, sonraki, final }: MiniSinavProps) {
  const sorular = useMemo(() => hamSorular.map(sabitSikKaristir), [hamSorular]);
  const [cevap, setCevap] = useState<(number | null)[]>(() => sorular.map(() => null));
  const [kayit, setKayit] = useState<ModulKaydi | null>(null);
  const [tur, setTur] = useState(0);
  const kaydedildi = useRef(false);
  const sonucRef = useRef<HTMLDivElement>(null);
  const gereken = gerekenDogru(sorular.length, MODUL_GECME_ORANI);

  useEffect(() => setKayit(modulKaydi(anahtar)), [anahtar]);

  const bitti = cevap.every((c) => c !== null);
  const sonuc = puanla(sorular, cevap, MODUL_GECME_ORANI);

  useEffect(() => {
    if (bitti && !kaydedildi.current) {
      kaydedildi.current = true;
      setKayit(quizKaydet(anahtar, sonuc.dogru, sonuc.toplam, sonuc.gecti));
      requestAnimationFrame(() => sonucRef.current?.focus());
    }
  }, [bitti, anahtar, sonuc.dogru, sonuc.toplam, sonuc.gecti]);

  // `kayit` sonuç yazıldıktan sonra değişir; o yüzden son modülün sonucu da burada görünür.
  const kalan = useMemo(() => (kayit ? kalanModuller(final.modulIdleri).length : final.modulIdleri.length), [kayit, final]);

  function yeniden() {
    kaydedildi.current = false;
    setCevap(sorular.map(() => null));
    setTur(tur + 1);
  }

  return (
    <section className="ada mini-sinav" aria-labelledby="mini-sinav-baslik">
      <h2 id="mini-sinav-baslik">Mini sınav</h2>
      <p className="yonerge">
        {sorular.length} sorudan en az {gereken} doğru yaparsanız modül tamamlanır.
        {kayit?.enIyi != null && ` Önceki en iyi puanınız: ${kayit.enIyi}/${kayit.soruSayisi ?? sorular.length}.`}
      </p>
      <ol className="sorular" key={tur}>
        {sorular.map((s, i) => {
          const c = cevap[i];
          return (
            <li key={i} className="soru-karti">
              <fieldset>
                <legend className="soru-metin">
                  <span className="soru-no">{i + 1}.</span> {s.soru}
                </legend>
                <div className="secenekler">
                  {s.secenekler.map((sec, j) => {
                    const d = c === null ? undefined : j === s.dogru ? 'dogru' : j === c ? 'yanlis' : undefined;
                    return (
                      <button
                        key={j}
                        type="button"
                        className="secenek"
                        data-durum={d}
                        aria-pressed={c === j}
                        disabled={c !== null}
                        onClick={() => setCevap(cevap.map((x, k) => (k === i ? j : x)))}
                      >
                        <span className="isaret" aria-hidden="true">
                          {d === 'dogru' ? '✓' : d === 'yanlis' ? '✗' : String.fromCharCode(65 + j)}
                        </span>
                        <span>
                          {sec}
                          {d === 'dogru' && <span className="gizli"> (doğru cevap)</span>}
                          {d === 'yanlis' && <span className="gizli"> (seçiminiz, yanlış)</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <div aria-live="polite">
                {c !== null && (
                  <div className="geri-bildirim" data-tur={c === s.dogru ? 'dogru' : 'yanlis'}>
                    <strong>{c === s.dogru ? 'Doğru!' : 'Yanlış.'}</strong>
                    {s.aciklama}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {bitti && (
        <div className="sinav-sonuc" ref={sonucRef} tabIndex={-1}>
          <div className="geri-bildirim" data-tur={sonuc.gecti ? 'dogru' : 'yanlis'}>
            <strong>
              {sonuc.dogru}/{sonuc.toplam} doğru. {sonuc.gecti ? 'Modül tamamlandı!' : `Tamamlamak için en az ${gereken} doğru gerekiyor.`}
            </strong>
            {kayit?.enIyi != null && `En iyi puanınız: ${kayit.enIyi}/${kayit.soruSayisi}.`}
          </div>
          <div className="satir">
            {kalan === 0 && (
              <a className="btn btn-ana" href={final.url}>Bütün modüller bitti: final sınavına gir →</a>
            )}
            {kalan > 0 && !sonraki && (
              <a className="btn btn-ikincil" href={final.kursUrl}>
                {sonuc.gecti ? `Sınav için ${kalan} modül kaldı, listeyi gör →` : 'Modül listesine dön →'}
              </a>
            )}
            {sonraki && kalan > 0 && (
              <a className={`btn ${sonuc.gecti ? 'btn-ana' : 'btn-ikincil'}`} href={sonraki.url}>
                Sonraki modül: {sonraki.baslik} →
              </a>
            )}
            <button type="button" className="btn btn-sade" onClick={yeniden}>
              Yeniden çöz
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
