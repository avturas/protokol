/** Türkçe büyük harf (i → İ, ı → I). */
export const buyukHarf = (s: string) => s.toLocaleUpperCase('tr-TR');
/** Türkçe küçük harf (I → ı, İ → i). */
export const kucukHarf = (s: string) => s.toLocaleLowerCase('tr-TR');

/** Adı temizler: baştaki/sondaki ve çift boşlukları atar. */
export const adTemizle = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Yerel saate göre "12 Aralık 2026". toISOString kullanılmaz (UTC kayması). */
export function tarihMetni(t: Date): string {
  return t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Yerel saate göre YYYY-AA-GG (belge numarası için). */
export function yerelGun(t: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
}

/** FNV-1a 32 bit. */
function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (const ch of s) {
    const kod = ch.codePointAt(0) ?? 0;
    // UTF-16 değil kod noktası bazında karıştır
    h ^= kod & 0xff;
    h = Math.imul(h, 0x01000193);
    h ^= kod >>> 8;
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Karışabilecek karakterler (0/O, 1/I) çıkarılmış alfabe. */
const ALFABE = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Ad ve tarihten türetilmiş kısa belge numarası: AVT-XXXXXX.
 * Yalnızca referans içindir; bir doğrulama aracı değildir.
 */
export function belgeNo(ad: string, tarih: Date): string {
  let h = fnv1a(`${buyukHarf(adTemizle(ad))}|${yerelGun(tarih)}`);
  let kod = '';
  for (let i = 0; i < 6; i++) {
    kod += ALFABE[h % ALFABE.length];
    h = Math.floor(h / ALFABE.length);
  }
  return `AVT-${kod}`;
}
