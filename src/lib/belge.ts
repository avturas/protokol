import { adTemizle, belgeNo, buyukHarf, tarihMetni } from './metin';

/**
 * Katılım Belgesi. Sunucu olmadığı için belge DOĞRULANAMAZ; bu yüzden metinde
 * "sertifika" ya da doğrulama çağrıştıran ifadeler kullanılmaz.
 */
export const BELGE_DIPNOTU =
  'Bu belge, çevrimiçi eğitimin kişi tarafından tamamlandığını gösterir; resmî bir yeterlilik belgesi değildir.';

export interface BelgeGirdisi {
  ad: string;
  /** Ör. "Protokol: A'dan Z'ye — Katılım Belgesi" */
  baslik: string;
  puan: number;
  soruSayisi: number;
  tamamlanan: number;
  modulSayisi: number;
  tarih: Date;
}

export interface BelgeBilgisi {
  kurum: string;
  baslik: string;
  ad: string;
  tarih: string;
  puan: string;
  moduller: string;
  no: string;
  dipnot: string;
  adres: string;
}

export const AD_EN_AZ = 2;
export const AD_EN_COK = 60;

/** Ad geçerli mi? Boşluklar temizlendikten sonra 2–60 karakter, en az bir harf. */
export function adGecerliMi(ad: string): boolean {
  const t = adTemizle(ad);
  return t.length >= AD_EN_AZ && t.length <= AD_EN_COK && /\p{L}/u.test(t);
}

/** Ekrandaki önizleme ile PDF'in aynı metni kullanması için tek kaynak. */
export function belgeBilgisi(g: BelgeGirdisi): BelgeBilgisi {
  const ad = adTemizle(g.ad);
  return {
    kurum: 'Avturas',
    baslik: g.baslik,
    ad: buyukHarf(ad),
    tarih: tarihMetni(g.tarih),
    puan: `${g.puan}/${g.soruSayisi}`,
    moduller: `${g.tamamlanan}/${g.modulSayisi}`,
    no: belgeNo(ad, g.tarih),
    dipnot: BELGE_DIPNOTU,
    adres: 'protokol.avturas.com',
  };
}

export interface FontVerisi {
  normal: ArrayBuffer | Uint8Array;
  kalin: ArrayBuffer | Uint8Array;
}

async function fontlariGetir(): Promise<FontVerisi> {
  const [n, k] = await Promise.all([
    fetch('/fonts/NotoSans-Regular.ttf').then((r) => {
      if (!r.ok) throw new Error('Font yüklenemedi');
      return r.arrayBuffer();
    }),
    fetch('/fonts/NotoSans-Bold.ttf').then((r) => {
      if (!r.ok) throw new Error('Font yüklenemedi');
      return r.arrayBuffer();
    }),
  ]);
  return { normal: n, kalin: k };
}

/**
 * PDF'i tarayıcıda üretir (A4 yatay). Türkçe karakterler için Noto Sans gömülür.
 * `fontlar` verilmezse /fonts altından indirilir (testlerde diskteki dosya verilir).
 */
export async function belgePdf(b: BelgeBilgisi, fontlar?: FontVerisi): Promise<Uint8Array> {
  const [{ PDFDocument, rgb }, fontkitMod, f] = await Promise.all([
    import('pdf-lib'),
    import('@pdf-lib/fontkit'),
    fontlar ? Promise.resolve(fontlar) : fontlariGetir(),
  ]);
  const fontkit = (fontkitMod as { default?: unknown }).default ?? fontkitMod;

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit as Parameters<typeof doc.registerFontkit>[0]);
  doc.setTitle(b.baslik);
  doc.setAuthor('Avturas');
  doc.setSubject(`${b.baslik} · ${b.ad}`);
  doc.setCreator('protokol.avturas.com');
  doc.setProducer('Avturas Protokol');
  doc.setLanguage('tr-TR');

  const normal = await doc.embedFont(f.normal, { subset: true });
  const kalin = await doc.embedFont(f.kalin, { subset: true });

  const G = 842;
  const Y = 595;
  const sayfa = doc.addPage([G, Y]);
  const lacivert = rgb(0x1a / 255, 0x1a / 255, 0x2e / 255);
  const mavi = rgb(0x25 / 255, 0x63 / 255, 0xeb / 255);
  const gri = rgb(0x4b / 255, 0x55 / 255, 0x63 / 255);
  const acikGri = rgb(0x9c / 255, 0xa3 / 255, 0xaf / 255);
  const zemin = rgb(0xf5 / 255, 0xf5 / 255, 0xf0 / 255);
  const kirmizi = rgb(0xe3 / 255, 0x0a / 255, 0x17 / 255);

  // Zemin ve çerçeve
  sayfa.drawRectangle({ x: 0, y: 0, width: G, height: Y, color: zemin });
  sayfa.drawRectangle({ x: 28, y: 28, width: G - 56, height: Y - 56, borderColor: lacivert, borderWidth: 2.5 });
  sayfa.drawRectangle({ x: 38, y: 38, width: G - 76, height: Y - 76, borderColor: acikGri, borderWidth: 0.75 });

  const ortala = (metin: string, y: number, font: typeof normal, boy: number, renk = lacivert, enGenis = G - 160) => {
    let b2 = boy;
    while (font.widthOfTextAtSize(metin, b2) > enGenis && b2 > 10) b2 -= 1;
    const w = font.widthOfTextAtSize(metin, b2);
    sayfa.drawText(metin, { x: (G - w) / 2, y, size: b2, font, color: renk });
    return b2;
  };

  // Üst: kurum adı ve küçük protokol masası işareti (4·2·1·3·5)
  ortala(buyukHarf(b.kurum), 500, kalin, 20, lacivert);
  ortala('PROTOKOL', 482, normal, 10, gri);
  const isaretX = G / 2 - 44;
  [0, 1, 2, 3, 4].forEach((i) => {
    sayfa.drawCircle({ x: isaretX + i * 22, y: 462, size: 4.5, color: i === 2 ? mavi : lacivert });
  });
  sayfa.drawRectangle({ x: isaretX - 10, y: 452, width: 108, height: 3, color: lacivert });

  // Başlık
  ortala(b.baslik, 404, kalin, 26, lacivert);
  sayfa.drawRectangle({ x: G / 2 - 40, y: 390, width: 80, height: 2, color: kirmizi });

  // Ad
  ortala('Bu belge,', 352, normal, 13, gri);
  ortala(b.ad, 308, kalin, 34, lacivert, G - 200);
  ortala('adlı katılımcının çevrimiçi eğitimi tamamladığını gösterir.', 278, normal, 13, gri);

  // Ayrıntılar: dört sütun
  const sutunlar: [string, string][] = [
    ['Tarih', b.tarih],
    ['Final sınavı puanı', b.puan],
    ['Tamamlanan modül', b.moduller],
    ['Belge no (referans)', b.no],
  ];
  const sutunG = (G - 160) / sutunlar.length;
  sutunlar.forEach(([etiket, deger], i) => {
    const cx = 80 + sutunG * i + sutunG / 2;
    const e = normal.widthOfTextAtSize(etiket, 10);
    sayfa.drawText(etiket, { x: cx - e / 2, y: 212, size: 10, font: normal, color: gri });
    const d = kalin.widthOfTextAtSize(deger, 15);
    sayfa.drawText(deger, { x: cx - d / 2, y: 190, size: 15, font: kalin, color: lacivert });
  });
  sayfa.drawLine({ start: { x: 80, y: 238 }, end: { x: G - 80, y: 238 }, thickness: 0.5, color: acikGri });
  sayfa.drawLine({ start: { x: 80, y: 172 }, end: { x: G - 80, y: 172 }, thickness: 0.5, color: acikGri });

  // Dipnot
  ortala(b.dipnot, 110, normal, 9.5, gri, G - 140);
  ortala('Belge numarası yalnızca referans içindir.', 94, normal, 9, acikGri);
  ortala(b.adres, 66, kalin, 10, mavi);

  return doc.save();
}

/** Üretilen PDF'i indirir. */
export function pdfIndir(bayt: Uint8Array, dosyaAdi = 'Avturas-Protokol-Katilim-Belgesi.pdf') {
  const blob = new Blob([bayt as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = dosyaAdi;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
