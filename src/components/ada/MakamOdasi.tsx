import { useState } from 'react';
import './adalar.css';

/**
 * Kuşbakışı makam odası. Kapı aşağıda.
 *   Çalışma bölümü: makam koltuğu (aşağı, odaya bakar) → makam masası → iki misafir sandalyesi (yukarı, masaya bakar)
 *   Oturma grubu:   iki tekli koltuk (aşağı bakar) → sehpa → kanepe (yukarı bakar)
 * Aşağı bakan birinin sağı, ekranın solundadır.
 */
export type OdaKoltugu = 'makam' | 'misafir-1' | 'misafir-2' | 'tekli-1' | 'tekli-2' | 'kanepe';

const AD: Record<OdaKoltugu, string> = {
  makam: 'Makam koltuğu',
  'misafir-1': 'Misafir sandalyesi',
  'misafir-2': 'Misafir sandalyesi',
  'tekli-1': 'Tekli koltuk',
  'tekli-2': 'Tekli koltuk',
  kanepe: 'Kanepe',
};

const TAM_AD: Record<OdaKoltugu, string> = {
  makam: 'Makam koltuğu, makam masasının arkasında',
  'misafir-1': 'Masanın önündeki misafir sandalyesi, makam sahibine göre sağda (ekranda solda)',
  'misafir-2': 'Masanın önündeki misafir sandalyesi, makam sahibine göre solda (ekranda sağda)',
  'tekli-1': 'Oturma grubunda ekranın solundaki tekli koltuk',
  'tekli-2': 'Oturma grubunda ekranın sağındaki tekli koltuk',
  kanepe: 'Oturma grubunda sehpanın karşısındaki kanepe',
};

const ASAGI: OdaKoltugu[] = ['makam', 'tekli-1', 'tekli-2'];

export interface OdaSecenegi {
  /** 2: en iyisi, 1: kabul edilebilir, 0: yanlış */
  puan: number;
  aciklama: string;
}

export interface OdaSenaryosu {
  /** Ör. "Siz il başkanısınız." */
  rol?: string;
  soru: string;
  /** Odada zaten oturan kişiler */
  dolu?: { koltuk: OdaKoltugu; ad: string }[];
  /** Değerlendirilen koltuklar; yazılmayan koltuk 0 puan alır. */
  secenekler: Partial<Record<OdaKoltugu, OdaSecenegi>>;
  /** Yazılmayan bir koltuk seçilirse gösterilecek açıklama */
  digerAciklama?: string;
}

export interface MakamOdasiProps {
  baslik?: string;
  senaryolar: OdaSenaryosu[];
}

export default function MakamOdasi({ baslik = 'Uygulama: Makam odasında kim nereye?', senaryolar }: MakamOdasiProps) {
  const [no, setNo] = useState(0);
  const [secim, setSecim] = useState<OdaKoltugu | null>(null);
  const [puanlar, setPuanlar] = useState<number[]>([]);
  const s = senaryolar[no];
  const enIyiPuan = Math.max(...Object.values(s.secenekler).map((x) => x!.puan));
  const enIyiler = (Object.keys(s.secenekler) as OdaKoltugu[]).filter((k) => s.secenekler[k]!.puan === enIyiPuan);
  const dolu = (k: OdaKoltugu) => s.dolu?.find((d) => d.koltuk === k);
  const sonuc = secim ? (s.secenekler[secim] ?? { puan: 0, aciklama: s.digerAciklama ?? 'Bu yer bu durumda uygun değil.' }) : null;
  const bitti = puanlar.length === senaryolar.length;
  const toplamMax = senaryolar.length * 2;

  function sec(k: OdaKoltugu) {
    setSecim(k);
    const p = s.secenekler[k]?.puan ?? 0;
    const normal = enIyiPuan ? Math.round((p / enIyiPuan) * 2) : 0;
    setPuanlar((x) => (x.length > no ? x : [...x, normal]));
  }

  const koltuk = (k: OdaKoltugu, ek = '') => {
    const d = dolu(k);
    const dr =
      secim === null
        ? undefined
        : enIyiler.includes(k)
          ? 'dogru'
          : k === secim
            ? (s.secenekler[k]?.puan ?? 0) > 0
              ? 'kismen'
              : 'yanlis'
            : undefined;
    return (
      <button
        type="button"
        className={`oda-koltuk ${ek}`}
        data-durum={dr}
        data-dolu={d ? '1' : undefined}
        disabled={secim !== null || !!d}
        aria-pressed={secim === k}
        aria-label={`${TAM_AD[k]}${d ? `, dolu: ${d.ad}` : ''}${dr === 'dogru' ? ', en iyi seçim' : ''}`}
        onClick={() => sec(k)}
      >
        <span className="oda-yon" aria-hidden="true">{ASAGI.includes(k) ? '▼' : '▲'}</span>
        <span aria-hidden="true">{d ? <strong>{d.ad}</strong> : AD[k]}</span>
        {dr && <span className="koltuk-isaret" aria-hidden="true">{dr === 'dogru' ? '✓' : dr === 'kismen' ? '~' : '✗'}</span>}
      </button>
    );
  };

  return (
    <div className="ada makam-odasi">
      <h3>{baslik}</h3>
      <p className="sayac">Senaryo {no + 1} / {senaryolar.length} · Puan: {puanlar.reduce((a, b) => a + b, 0)} / {toplamMax}</p>
      {s.rol && <p className="oda-rol">{s.rol}</p>}
      <p className="arac-soru"><strong>{s.soru}</strong></p>

      <div className="oda" role="group" aria-label="Kuşbakışı makam odası; kapı aşağıda. Oklar koltuğun baktığı yönü gösterir.">
        <div className="oda-bolum">
          <span className="oda-baslik" aria-hidden="true">Çalışma bölümü</span>
          {koltuk('makam', 'tek')}
          <div className="oda-masa" aria-hidden="true">Makam masası</div>
          <div className="oda-sira">
            {koltuk('misafir-1')}
            {koltuk('misafir-2')}
          </div>
        </div>
        <div className="oda-bolum">
          <span className="oda-baslik" aria-hidden="true">Oturma grubu</span>
          <div className="oda-sira">
            {koltuk('tekli-1')}
            {koltuk('tekli-2')}
          </div>
          <div className="oda-sehpa" aria-hidden="true">Sehpa</div>
          {koltuk('kanepe', 'tek genis')}
        </div>
        <div className="oda-kapi" aria-hidden="true">🚪 Kapı</div>
      </div>
      <p className="dipnot">Oklar koltuğun baktığı yönü gösterir. ▼ ile işaretli koltukta oturanın sağı, ekranın solundadır.</p>

      <div aria-live="polite">
        {sonuc && (
          <div className="geri-bildirim" data-tur={sonuc.puan === enIyiPuan ? 'dogru' : sonuc.puan > 0 ? 'kismen' : 'yanlis'}>
            <strong>
              {sonuc.puan === enIyiPuan ? 'En iyi seçim.' : sonuc.puan > 0 ? 'Kabul edilebilir, ama daha iyisi var.' : 'Uygun değil.'}
            </strong>
            {sonuc.aciklama}
            {sonuc.puan !== enIyiPuan && enIyiler[0] && (
              <p className="ek"><strong>En iyisi:</strong> {s.secenekler[enIyiler[0]]!.aciklama}</p>
            )}
          </div>
        )}
      </div>
      <div className="satir">
        {secim && no < senaryolar.length - 1 && (
          <button type="button" className="btn btn-ikincil" onClick={() => { setNo(no + 1); setSecim(null); }}>
            Sonraki senaryo →
          </button>
        )}
        {secim && bitti && (
          <>
            <p className="oda-sonuc"><strong>Toplam: {puanlar.reduce((a, b) => a + b, 0)} / {toplamMax}</strong></p>
            <button type="button" className="btn btn-sade" onClick={() => { setNo(0); setSecim(null); setPuanlar([]); }}>
              Baştan başla
            </button>
          </>
        )}
      </div>
    </div>
  );
}
