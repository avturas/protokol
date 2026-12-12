import type { Soru } from './puanlama';

export type Seviye = 'temel' | 'orta' | 'ileri';
export const SEVIYELER: Seviye[] = ['temel', 'orta', 'ileri'];

export interface HavuzSorusu extends Soru {
  /** Sorunun geldiği modülün kimliği */
  modul: string;
  modulBaslik: string;
  seviye: Seviye;
}

export type Rastgele = () => number;

/** Tohumlu, tekrarlanabilir rastgele sayı üreteci (mulberry32). Testler için. */
export function tohumlu(tohum: number): Rastgele {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates; girdiyi değiştirmez. */
export function karistir<T>(dizi: readonly T[], r: Rastgele = Math.random): T[] {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Seviyelere düşecek soru sayısını hesaplar: önce eşit böler, artanı havuzu büyük
 * olana verir; bir seviyenin havuzu yetmezse eksik kalanı diğerlerine dağıtır.
 */
export function seviyeKotalari(
  havuzBoyu: Record<Seviye, number>,
  adet: number,
): Record<Seviye, number> {
  const kota: Record<Seviye, number> = { temel: 0, orta: 0, ileri: 0 };
  const toplamHavuz = SEVIYELER.reduce((t, s) => t + havuzBoyu[s], 0);
  let kalan = Math.min(adet, toplamHavuz);
  // Turlar hâlinde, her turda yeri olan seviyelere birer birer dağıt.
  // Eşitlik durumunda havuzu büyük olan önce alır.
  const sira = [...SEVIYELER].sort((a, b) => havuzBoyu[b] - havuzBoyu[a]);
  while (kalan > 0) {
    let verildi = false;
    for (const s of sira) {
      if (kalan === 0) break;
      if (kota[s] < havuzBoyu[s]) {
        kota[s]++;
        kalan--;
        verildi = true;
      }
    }
    if (!verildi) break;
  }
  return kota;
}

/**
 * Seviye içinde modüllerden sırayla (round-robin) soru alır; böylece sorular tek bir
 * modülde yığılmaz.
 */
function modullerdenSec(sorular: HavuzSorusu[], adet: number, r: Rastgele): HavuzSorusu[] {
  const gruplar = new Map<string, HavuzSorusu[]>();
  for (const s of sorular) {
    const g = gruplar.get(s.modul) ?? [];
    g.push(s);
    gruplar.set(s.modul, g);
  }
  const kuyruklar = karistir([...gruplar.values()], r).map((g) => karistir(g, r));
  const secilen: HavuzSorusu[] = [];
  while (secilen.length < adet && kuyruklar.some((k) => k.length)) {
    for (const k of kuyruklar) {
      if (secilen.length >= adet) break;
      const s = k.shift();
      if (s) secilen.push(s);
    }
  }
  return secilen;
}

/** Şıkların yerini karıştırır, doğru cevabın sırasını günceller. */
export function sikKaristir<T extends Soru>(soru: T, r: Rastgele = Math.random): T {
  const sira = karistir(
    soru.secenekler.map((_, i) => i),
    r,
  );
  return {
    ...soru,
    secenekler: sira.map((i) => soru.secenekler[i]),
    dogru: sira.indexOf(soru.dogru),
  };
}

/** Final sınavı için havuzdan dengeli ve rastgele `adet` soru seçer. */
export function sinavSec(
  havuz: HavuzSorusu[],
  adet = 20,
  r: Rastgele = Math.random,
): HavuzSorusu[] {
  const seviyeye: Record<Seviye, HavuzSorusu[]> = { temel: [], orta: [], ileri: [] };
  for (const s of havuz) seviyeye[s.seviye].push(s);
  const kota = seviyeKotalari(
    { temel: seviyeye.temel.length, orta: seviyeye.orta.length, ileri: seviyeye.ileri.length },
    adet,
  );
  // Seviye sırası korunur: temelden ileriye doğru zorlaşır.
  const secilen = SEVIYELER.flatMap((s) => karistir(modullerdenSec(seviyeye[s], kota[s], r), r));
  return secilen.map((s) => sikKaristir(s, r));
}

/** Metinden sabit bir tohum. */
function metinTohumu(s: string): number {
  let h = 7;
  for (const ch of s) h = (Math.imul(h, 31) + (ch.codePointAt(0) ?? 0)) >>> 0;
  return h;
}

/**
 * Öğelerin dizinlerini, içeriğe bağlı SABİT bir sırayla karıştırır: sunucuda ve
 * tarayıcıda aynı sonuç çıkar (hydration uyuşmazlığı olmaz). İki ve daha fazla
 * öğede sonuç hiçbir zaman doğru (karıştırılmamış) sıra olmaz.
 */
export function sabitKaristir(ogeler: string[]): number[] {
  const dizin = ogeler.map((_, i) => i);
  if (ogeler.length < 2) return dizin;
  const r = tohumlu(metinTohumu(ogeler.join('|')));
  for (let deneme = 0; deneme < 20; deneme++) {
    const k = karistir(dizin, r);
    if (k.some((v, i) => v !== i)) return k;
  }
  return [...dizin].reverse();
}

/**
 * Şıkları soru metnine bağlı SABİT bir sırayla karıştırır. Mini sınavlarda içerik
 * yazarının doğru şıkkı hep aynı yere koyma alışkanlığını gizler; sunucu ve tarayıcı
 * aynı sırayı üretir.
 */
export function sabitSikKaristir<T extends Soru>(soru: T): T {
  return sikKaristir(soru, tohumlu(metinTohumu(`${soru.soru}|${soru.secenekler.join('|')}`)));
}
