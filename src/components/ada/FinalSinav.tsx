import { useEffect, useRef, useState } from 'react';
import { SINAV_GECME_ORANI, gerekenDogru, puanla } from '../../lib/puanlama';
import { sinavSec, type HavuzSorusu } from '../../lib/sinav';
import { ilerlemeyiIzle, kalanModuller, kaliciMi, oku, sinavKaydet, type SinavKaydi } from '../../lib/depo';
import { AD_EN_COK, adGecerliMi, belgeBilgisi, belgePdf, pdfIndir, type BelgeBilgisi } from '../../lib/belge';
import './adalar.css';

export interface FinalSinavProps {
  kurs: string;
  belgeBaslik: string;
  havuz: HavuzSorusu[];
  adet: number;
  /** Kurstaki (taslak olmayan) modüller; hepsi tamamlanmadan sınav başlatılamaz */
  moduller: { id: string; no: number; baslik: string; url: string }[];
}

type Asama = 'giris' | 'sinav' | 'sonuc';

export default function FinalSinav({ kurs, belgeBaslik, havuz, adet, moduller }: FinalSinavProps) {
  const [asama, setAsama] = useState<Asama>('giris');
  const [sorular, setSorular] = useState<HavuzSorusu[]>([]);
  const [cevap, setCevap] = useState<(number | null)[]>([]);
  const [sira, setSira] = useState(0);
  const [kayit, setKayit] = useState<SinavKaydi | null>(null);
  /** Tamamlanmamış modül kimlikleri; null: henüz okunmadı (sunucu çıktısı) */
  const [kalan, setKalan] = useState<string[] | null>(null);
  const modulSayisi = moduller.length;
  const odak = useRef<HTMLElement>(null);
  const toplam = Math.min(adet, havuz.length);
  const gereken = gerekenDogru(toplam, SINAV_GECME_ORANI);

  useEffect(
    () =>
      ilerlemeyiIzle(() => {
        setKayit(oku().sinavlar[kurs] ?? null);
        setKalan(kalanModuller(moduller.map((m) => m.id)));
      }),
    [kurs, moduller],
  );

  const ilk = useRef(true);
  useEffect(() => {
    // İlk açılışta odağı taşıma (sayfa kaymasın); aşama ya da soru değişince taşı.
    if (ilk.current) {
      ilk.current = false;
      return;
    }
    odak.current?.focus();
  }, [asama, sira]);

  function basla() {
    if (kalanModuller(moduller.map((m) => m.id)).length > 0) return;
    const s = sinavSec(havuz, adet);
    setSorular(s);
    setCevap(s.map(() => null));
    setSira(0);
    setAsama('sinav');
  }

  function bitir() {
    const r = puanla(sorular, cevap, SINAV_GECME_ORANI);
    setKayit(sinavKaydet(kurs, r.dogru, r.toplam, r.gecti));
    setAsama('sonuc');
  }

  if (asama === 'giris' && kalan === null) {
    return (
      <section className="ada final">
        <p className="soluk">İlerlemeniz kontrol ediliyor…</p>
        <noscript>Sınav için tarayıcınızda JavaScript açık olmalıdır.</noscript>
      </section>
    );
  }

  if (asama === 'giris' && kalan && kalan.length > 0) {
    const tamam = modulSayisi - kalan.length;
    return (
      <section className="ada final" aria-labelledby="final-baslik">
        <h2 id="final-baslik"><span aria-hidden="true">🔒</span> Sınav henüz açık değil</h2>
        <p>
          Final sınavı, {modulSayisi} modülün tamamını bitirdiğinizde açılır. Bir modül, sonundaki mini sınavda en az 3 doğru yaptığınızda tamamlanır.
        </p>
        <p className="sayac">{tamam} / {modulSayisi} modül tamamlandı</p>
        <div className="cubuk" role="progressbar" aria-label="Tamamlanan modüller" aria-valuemin={0} aria-valuemax={modulSayisi} aria-valuenow={tamam}>
          <span style={{ width: `${(tamam / modulSayisi) * 100}%` }} />
        </div>
        {!kaliciMi() && (
          <div className="geri-bildirim" data-tur="kismen">
            <strong>Tarayıcınız ilerlemeyi saklamıyor.</strong>
            Bu yüzden tamamladığınız modüller hatırlanamaz ve sınav açılamaz. Site verilerine (localStorage) izin verin ya da başka bir tarayıcı kullanın.
          </div>
        )}
        <h3>Kalan modüller</h3>
        <ul className="final-kalan">
          {moduller.filter((m) => kalan.includes(m.id)).map((m) => (
            <li key={m.id}><a href={m.url}>{m.no}. {m.baslik}</a></li>
          ))}
        </ul>
      </section>
    );
  }

  if (asama === 'giris') {
    return (
      <section className="ada final" aria-labelledby="final-baslik">
        <h2 id="final-baslik" ref={odak as React.RefObject<HTMLHeadingElement>} tabIndex={-1}>Sınava hazır mısınız?</h2>
        <ul className="final-kurallar">
          <li>Bütün seviyelerden dengeli olarak seçilen <strong>{toplam} soru</strong>. Her denemede sorular yeniden seçilir.</li>
          <li>Geçme notu <strong>{gereken}/{toplam}</strong> (%{Math.round(SINAV_GECME_ORANI * 100)}).</li>
          <li>Sorular tek tek gelir; ilerleyip geri dönebilirsiniz. Sonuç sınavın sonunda gösterilir.</li>
          <li>Geçerseniz adınızı yazıp <strong>Katılım Belgesi</strong>'ni (PDF) indirebilirsiniz.</li>
        </ul>
        {kayit?.enIyi != null && (
          <p className="soluk">Önceki en iyi puanınız: {kayit.enIyi}/{kayit.soruSayisi}{kayit.gecti ? ' · geçtiniz' : ''}.</p>
        )}
        <button type="button" className="btn btn-ana" onClick={basla}>Sınavı başlat</button>
      </section>
    );
  }

  if (asama === 'sinav') {
    const s = sorular[sira];
    const c = cevap[sira];
    const yanitlanan = cevap.filter((x) => x !== null).length;
    const son = sira === sorular.length - 1;
    return (
      <section className="ada final" aria-labelledby="final-soru">
        <div className="final-ust">
          <span className="sayac">Soru {sira + 1} / {sorular.length} · {yanitlanan} yanıtlandı</span>
          <span className="rozet">{s.modulBaslik}</span>
        </div>
        <div className="cubuk" role="progressbar" aria-label="Sınav ilerlemesi" aria-valuemin={0} aria-valuemax={sorular.length} aria-valuenow={sira + 1}>
          <span style={{ width: `${((sira + 1) / sorular.length) * 100}%` }} />
        </div>
        <fieldset className="final-soru">
          <legend id="final-soru" className="soru-metin" ref={odak as React.RefObject<HTMLLegendElement>} tabIndex={-1}>
            {s.soru}
          </legend>
          <div className="secenekler">
            {s.secenekler.map((sec, j) => (
              <button
                key={j}
                type="button"
                className="secenek"
                aria-pressed={c === j}
                onClick={() => setCevap(cevap.map((x, k) => (k === sira ? j : x)))}
              >
                <span className="isaret" aria-hidden="true">{String.fromCharCode(65 + j)}</span>
                <span>{sec}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <div className="satir final-gezinti">
          <button type="button" className="btn btn-ikincil" disabled={sira === 0} onClick={() => setSira(sira - 1)}>← Önceki</button>
          {!son && (
            <button type="button" className="btn btn-ana" onClick={() => setSira(sira + 1)}>
              {c === null ? 'Boş geç →' : 'Sonraki →'}
            </button>
          )}
          {son && (
            <button type="button" className="btn btn-ana" onClick={bitir}>
              Sınavı bitir
            </button>
          )}
        </div>
        {son && yanitlanan < sorular.length && (
          <p className="soluk">{sorular.length - yanitlanan} soru boş. Boş sorular yanlış sayılır; geri dönüp yanıtlayabilirsiniz.</p>
        )}
      </section>
    );
  }

  // Sonuç
  const r = puanla(sorular, cevap, SINAV_GECME_ORANI);
  return (
    <section className="ada final" aria-labelledby="final-sonuc">
      <h2 id="final-sonuc" ref={odak as React.RefObject<HTMLHeadingElement>} tabIndex={-1}>
        {r.gecti ? 'Tebrikler, sınavı geçtiniz!' : 'Bu sefer olmadı.'}
      </h2>
      <div className="geri-bildirim" data-tur={r.gecti ? 'dogru' : 'yanlis'}>
        <strong>{r.dogru}/{r.toplam} doğru</strong>
        {r.gecti ? 'Aşağıdan adınızı yazıp Katılım Belgesi\'ni oluşturabilirsiniz.' : `Geçmek için en az ${gereken} doğru gerekiyor. Yanlışlarınızın açıklamalarına göz atıp yeniden deneyin.`}
      </div>

      {r.gecti && (
        <BelgeAlani
          puan={r.dogru}
          soruSayisi={r.toplam}
          tamamlanan={modulSayisi - (kalan?.length ?? 0)}
          modulSayisi={modulSayisi}
          baslik={belgeBaslik}
        />
      )}

      {r.yanlislar.length > 0 && (
        <details className="final-yanlislar" open={!r.gecti}>
          <summary>Yanlış ve boş bıraktığınız sorular ({r.yanlislar.length})</summary>
          <ol>
            {r.yanlislar.map((i) => {
              const s = sorular[i];
              const c = cevap[i];
              return (
                <li key={i}>
                  <p className="soru-metin">{s.soru}</p>
                  <p>
                    <strong>Sizin cevabınız:</strong> {c === null ? 'Boş' : s.secenekler[c]}
                  </p>
                  <p>
                    <strong>Doğru cevap:</strong> {s.secenekler[s.dogru]}
                  </p>
                  <p className="soluk">{s.aciklama}</p>
                  <p className="soluk">Modül: {s.modulBaslik}</p>
                </li>
              );
            })}
          </ol>
        </details>
      )}

      <div className="satir">
        <button type="button" className={`btn ${r.gecti ? 'btn-sade' : 'btn-ana'}`} onClick={basla}>
          {r.gecti ? 'Sınavı yeniden çöz' : 'Yeniden dene (yeni sorular)'}
        </button>
      </div>
    </section>
  );
}

function BelgeAlani(p: { puan: number; soruSayisi: number; tamamlanan: number; modulSayisi: number; baslik: string }) {
  const [ad, setAd] = useState('');
  const [bilgi, setBilgi] = useState<BelgeBilgisi | null>(null);
  const [durum, setDurum] = useState<'bos' | 'hazirlaniyor' | 'hata'>('bos');
  const gecerli = adGecerliMi(ad);

  function olustur(e: React.FormEvent) {
    e.preventDefault();
    if (!gecerli) return;
    setBilgi(
      belgeBilgisi({
        ad,
        baslik: p.baslik,
        puan: p.puan,
        soruSayisi: p.soruSayisi,
        tamamlanan: p.tamamlanan,
        modulSayisi: p.modulSayisi,
        tarih: new Date(),
      }),
    );
  }

  async function indir() {
    if (!bilgi) return;
    setDurum('hazirlaniyor');
    try {
      const bayt = await belgePdf(bilgi);
      pdfIndir(bayt);
      setDurum('bos');
    } catch {
      setDurum('hata');
    }
  }

  return (
    <div className="belge-alani">
      <form className="belge-form" onSubmit={olustur}>
        <label htmlFor="belge-ad">Belgede görünecek adınız ve soyadınız</label>
        <div className="satir">
          <input
            id="belge-ad"
            type="text"
            autoComplete="name"
            maxLength={AD_EN_COK}
            value={ad}
            onChange={(e) => { setAd(e.target.value); setBilgi(null); }}
            aria-describedby="belge-ad-not"
          />
          <button type="submit" className="btn btn-ana" disabled={!gecerli}>Belgeyi oluştur</button>
        </div>
        <p id="belge-ad-not" className="soluk">
          Adınız yalnızca bu tarayıcıda belgeyi üretmek için kullanılır; hiçbir yere gönderilmez ve saklanmaz.
        </p>
      </form>

      {bilgi && (
        <>
          <BelgeOnizleme b={bilgi} />
          <div className="satir">
            <button type="button" className="btn btn-ana" onClick={indir} disabled={durum === 'hazirlaniyor'}>
              {durum === 'hazirlaniyor' ? 'PDF hazırlanıyor…' : 'PDF indir'}
            </button>
            <span aria-live="polite" className="soluk">
              {durum === 'hata' && 'PDF oluşturulamadı. Bağlantınızı kontrol edip yeniden deneyin.'}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

function BelgeOnizleme({ b }: { b: BelgeBilgisi }) {
  return (
    <figure className="belge-onizleme" aria-label="Katılım Belgesi önizlemesi">
      <div className="belge-kagit">
        <p className="belge-kurum">{b.kurum.toLocaleUpperCase('tr-TR')}</p>
        <p className="belge-alt">PROTOKOL</p>
        <p className="belge-baslik">{b.baslik}</p>
        <p className="belge-metin">Bu belge,</p>
        <p className="belge-ad">{b.ad}</p>
        <p className="belge-metin">adlı katılımcının çevrimiçi eğitimi tamamladığını gösterir.</p>
        <dl className="belge-ayrinti">
          <div><dt>Tarih</dt><dd>{b.tarih}</dd></div>
          <div><dt>Final sınavı puanı</dt><dd>{b.puan}</dd></div>
          <div><dt>Tamamlanan modül</dt><dd>{b.moduller}</dd></div>
          <div><dt>Belge no (referans)</dt><dd>{b.no}</dd></div>
        </dl>
        <p className="belge-dipnot">{b.dipnot}</p>
        <p className="belge-adres">{b.adres}</p>
      </div>
    </figure>
  );
}
