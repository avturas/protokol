import { useState } from 'react';
import { protokolSirasi, yerlesimDenetle } from '../../lib/oturma';
import './adalar.css';

export interface OturmaKisi {
  /** Tam unvan, ör. "Genel Başkan Yardımcısı" */
  ad: string;
  /** Geniş ekranda koltukta görünecek kısaltma, ör. "GBY" */
  kisa: string;
}

export type Duzen = 'masa' | 'fotograf';

export interface OturmaTuru {
  baslik: string;
  aciklama?: string;
  /** Kişiler öndegelim sırasıyla (ilk yazılan en kıdemli) */
  kisiler: OturmaKisi[];
  /** "masa": kürsü/protokol masası; "fotograf": ayakta toplu fotoğraf. Varsayılan: bileşenin düzeni. */
  duzen?: Duzen;
}

export interface OturmaPlaniProps {
  baslik?: string;
  turlar: OturmaTuru[];
  /** Bütün turlar için varsayılan düzen */
  duzen?: Duzen;
  /** En altta gösterilecek çekince notu */
  not?: string;
}

const SOZ = {
  masa: {
    yer: 'koltuk',
    yerden: 'koltuktan',
    yere: 'koltuğa',
    sag: '← Oturanların sağı',
    sol: 'Oturanların solu →',
    izleyici: 'İzleyici burada',
    grup: 'Masadaki koltuklar, izleyicinin solundan sağına',
    yonerge: 'Önce listeden bir kişiye, sonra masadaki bir koltuğa tıklayın.',
  },
  fotograf: {
    yer: 'yer',
    yerden: 'yerden',
    yere: 'yere',
    sag: '← Duranların sağı',
    sol: 'Duranların solu →',
    izleyici: 'Fotoğrafçı burada',
    grup: 'Fotoğraf karesindeki yerler, fotoğrafçının solundan sağına',
    yonerge: 'Önce listeden bir kişiye, sonra fotoğraf karesindeki bir yere tıklayın.',
  },
} as const;

/** Tıkla seç, tıkla yerleştir: tek sıralı protokol masası ya da toplu fotoğraf. */
export default function OturmaPlani({ baslik = 'Uygulama: Oturma planı', turlar, duzen = 'masa', not }: OturmaPlaniProps) {
  const [turNo, setTurNo] = useState(0);
  const [cozulen, setCozulen] = useState<Set<number>>(new Set());
  return (
    <div className="ada oturma">
      <h3>{baslik}</h3>
      {turlar.length > 1 && (
        <div className="turlar" role="group" aria-label="Turlar">
          {turlar.map((_, i) => (
            <button key={i} type="button" className="btn btn-ikincil kucuk" aria-pressed={i === turNo} onClick={() => setTurNo(i)}>
              Tur {i + 1}
              {cozulen.has(i) && <span aria-label=" (çözüldü)"> ✓</span>}
            </button>
          ))}
        </div>
      )}
      <Tur
        key={turNo}
        tur={turlar[turNo]}
        duzen={turlar[turNo].duzen ?? duzen}
        cozuldu={() => setCozulen((s) => new Set(s).add(turNo))}
        sonraki={turNo < turlar.length - 1 ? () => setTurNo(turNo + 1) : undefined}
      />
      {not && <p className="dipnot">{not}</p>}
    </div>
  );
}

type Yerlesim = (number | null)[]; // yer → kişinin öndegelim numarası

function Tur({ tur, duzen, cozuldu, sonraki }: { tur: OturmaTuru; duzen: Duzen; cozuldu: () => void; sonraki?: () => void }) {
  const n = tur.kisiler.length;
  const s = SOZ[duzen];
  const [yerlesim, setYerlesim] = useState<Yerlesim>(() => Array(n).fill(null));
  const [secili, setSecili] = useState<number | null>(null);
  const [denetim, setDenetim] = useState<boolean[] | null>(null);
  const [duyuru, setDuyuru] = useState('');
  const [cozumGoster, setCozumGoster] = useState(false);

  const kisiAdi = (no: number) => tur.kisiler[no - 1].ad;
  const yeriNe = (no: number) => yerlesim.indexOf(no);
  const hepsiDolu = yerlesim.every((k) => k !== null);
  const dogruSayisi = denetim ? denetim.filter(Boolean).length : 0;
  const hepsiDogru = denetim !== null && dogruSayisi === n;
  const dogruSira = protokolSirasi(n);

  function kisiSec(no: number) {
    const yeni = secili === no ? null : no;
    setSecili(yeni);
    setDuyuru(yeni ? `${kisiAdi(no)} seçildi. Şimdi bir ${s.yer} seçin.` : 'Seçim kaldırıldı.');
  }

  function yereTikla(k: number) {
    const oturan = yerlesim[k];
    if (secili === null) {
      if (oturan !== null) {
        setSecili(oturan);
        setDuyuru(`${kisiAdi(oturan)} seçildi. Başka bir yere taşıyabilir ya da listeye geri koyabilirsiniz.`);
      }
      return;
    }
    const yeni = [...yerlesim];
    const eski = yeni.indexOf(secili);
    if (eski === k) {
      setSecili(null);
      return;
    }
    if (eski !== -1) yeni[eski] = oturan; // yer değiştir
    yeni[k] = secili;
    setYerlesim(yeni);
    setDuyuru(
      `${kisiAdi(secili)}, soldan ${k + 1}. ${s.yere} yerleşti.` +
        (oturan !== null && eski === -1 ? ` ${kisiAdi(oturan)} listeye döndü.` : ''),
    );
    setSecili(null);
    setDenetim(null);
  }

  function listeyeDondur() {
    if (secili === null) return;
    setYerlesim(yerlesim.map((k) => (k === secili ? null : k)));
    setDuyuru(`${kisiAdi(secili)} listeye döndü.`);
    setSecili(null);
    setDenetim(null);
  }

  function kontrol() {
    const d = yerlesimDenetle(yerlesim);
    setDenetim(d);
    const dogru = d.filter(Boolean).length;
    if (dogru === n) cozuldu();
    setDuyuru(dogru === n ? 'Tebrikler, hepsi doğru.' : `${n} ${s.yerden} ${dogru} tanesi doğru. Yanlışlar işaretlendi.`);
  }

  function temizle() {
    setYerlesim(Array(n).fill(null));
    setSecili(null);
    setDenetim(null);
    setCozumGoster(false);
    setDuyuru('Temizlendi.');
  }

  return (
    <>
      <p className="tur-baslik"><strong>{tur.baslik}</strong></p>
      {tur.aciklama && <p className="yonerge">{tur.aciklama}</p>}
      <p className="yonerge">{s.yonerge} Klavyede Tab ile gezinip Enter ya da Boşluk ile seçebilirsiniz.</p>

      <div className="kisiler" role="group" aria-label="Kişiler (öndegelim sırasıyla)">
        {tur.kisiler.map((k, i) => {
          const no = i + 1;
          const yer = yeriNe(no);
          return (
            <button
              key={no}
              type="button"
              className="kisi-karti"
              aria-pressed={secili === no}
              data-yerde={yer !== -1 ? '1' : undefined}
              onClick={() => kisiSec(no)}
              disabled={cozumGoster}
            >
              <span className="kisi-no" aria-hidden="true">{no}</span>
              <span>
                {k.ad}
                <span className="gizli">, öndegelim sırası {no}</span>
                {yer !== -1 && <span className="kisi-yer"> · soldan {yer + 1}. {s.yer}</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="masa-alan" data-duzen={duzen}>
        <div className="yon-etiketleri" aria-hidden="true">
          <span>{s.sag}</span>
          <span>{s.sol}</span>
        </div>
        <div className="koltuklar" role="group" aria-label={s.grup} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {yerlesim.map((kisi, k) => {
            const d = denetim ? (denetim[k] ? 'dogru' : 'yanlis') : undefined;
            const etiket =
              `Soldan ${k + 1}. ${s.yer}: ` +
              (kisi ? kisiAdi(kisi) : 'boş') +
              (d === 'dogru' ? ', doğru' : d === 'yanlis' ? ', yanlış' : '');
            return (
              <button
                key={k}
                type="button"
                className="koltuk"
                data-durum={d}
                data-dolu={kisi ? '1' : undefined}
                aria-label={etiket}
                onClick={() => yereTikla(k)}
                disabled={cozumGoster}
              >
                {kisi ? (
                  <>
                    <span className="koltuk-no">{kisi}</span>
                    <span className="koltuk-kisa">{tur.kisiler[kisi - 1].kisa}</span>
                  </>
                ) : (
                  <span className="koltuk-bos">boş</span>
                )}
                {d && <span className="koltuk-isaret" aria-hidden="true">{d === 'dogru' ? '✓' : '✗'}</span>}
              </button>
            );
          })}
        </div>
        {duzen === 'masa' ? <div className="masa-tabla" aria-hidden="true" /> : <div className="zemin-cizgi" aria-hidden="true" />}
        <p className="izleyici-etiketi">
          <span aria-hidden="true">{duzen === 'fotograf' ? '📷 ' : '▲ '}</span>
          {s.izleyici}
          <span aria-hidden="true">{duzen === 'fotograf' ? '' : ' ▲'}</span>
        </p>
      </div>

      <div className="satir arac-cubugu">
        <button type="button" className="btn btn-ana" onClick={kontrol} disabled={!hepsiDolu || cozumGoster}>
          Kontrol et
        </button>
        {secili !== null && yeriNe(secili) !== -1 && (
          <button type="button" className="btn btn-ikincil" onClick={listeyeDondur}>
            Seçileni listeye geri koy
          </button>
        )}
        <button type="button" className="btn btn-sade" onClick={temizle}>
          Temizle
        </button>
        {!cozumGoster && denetim && !hepsiDogru && (
          <button
            type="button"
            className="btn btn-sade"
            onClick={() => {
              setYerlesim(dogruSira);
              setCozumGoster(true);
              setDenetim(null);
              setSecili(null);
              setDuyuru(`Doğru düzen gösteriliyor: soldan sağa ${dogruSira.join(', ')}.`);
            }}
          >
            Doğru düzeni göster
          </button>
        )}
      </div>

      <div aria-live="polite">
        <span className="gizli">{duyuru}</span>
        {denetim && (
          <div className="geri-bildirim" data-tur={hepsiDogru ? 'dogru' : dogruSayisi > 0 ? 'kismen' : 'yanlis'}>
            <strong>{hepsiDogru ? 'Kusursuz!' : `${n} ${s.yerden} ${dogruSayisi} tanesi doğru.`}</strong>
            {hepsiDogru
              ? `Soldan sağa ${dogruSira.join(' · ')}. En kıdemli ortada, ikinci kişi onun sağında (${duzen === 'fotograf' ? 'fotoğrafçının' : 'izleyicinin'} solunda).`
              : `İpucu: 1 numara ortaya (çift sayıda, orta eksenin ${duzen === 'fotograf' ? 'duranlara' : 'oturanlara'} göre sağına). Tek sayıda 2 numara 1'in sağına, yani ${duzen === 'fotograf' ? 'fotoğrafçının' : 'izleyicinin'} soluna; 3 numara soluna. Sonra dışa doğru dönüşümlü devam edin.`}
          </div>
        )}
        {cozumGoster && (
          <div className="geri-bildirim">
            <strong>Doğru düzen: {dogruSira.join(' · ')}</strong>
            Numaralar öndegelim sırasıdır. Yeniden denemek için “Temizle”ye basın.
          </div>
        )}
      </div>

      {hepsiDogru && sonraki && (
        <button type="button" className="btn btn-ikincil" onClick={sonraki}>
          Sonraki tur →
        </button>
      )}
    </>
  );
}
