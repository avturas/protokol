/**
 * İlerleme deposu. Yalnızca tarayıcının localStorage'ını kullanır; hiçbir veri
 * dışarı gönderilmez. localStorage yoksa (gizli sekme, kapalı çerez, SSR) bellek
 * içi bir yedekle çalışır: site bozulmaz, yalnızca ilerleme kalıcı olmaz.
 */

export const DEPO_ANAHTARI = 'avturas-egitim:v1';

export interface ModulKaydi {
  /** Modül sayfası en az bir kez açıldı mı */
  basladi: boolean;
  /** Mini sınavdaki en iyi doğru sayısı (yoksa null) */
  enIyi: number | null;
  /** Mini sınavdaki soru sayısı */
  soruSayisi: number | null;
  /** En az bir kez geçme eşiği aşıldı mı */
  tamamlandi: boolean;
}

export interface SinavKaydi {
  enIyi: number | null;
  soruSayisi: number | null;
  gecti: boolean;
}

export interface DepoVerisi {
  /** Anahtar: "<kurs>/<modul>" */
  moduller: Record<string, ModulKaydi>;
  /** Anahtar: kurs kimliği */
  sinavlar: Record<string, SinavKaydi>;
}

export type DepoArka = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const bos = (): DepoVerisi => ({ moduller: {}, sinavlar: {} });

function bellekArka(): DepoArka {
  const m = new Map<string, string>();
  return {
    getItem: (k) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
  };
}

let yedek: DepoArka | null = null;

/** İlerleme sayfalar arasında korunuyor mu (localStorage kullanılabiliyor mu)? */
export function kaliciMi(): boolean {
  return arkaBul() !== yedek;
}

/** Kullanılabilir localStorage'ı ya da bellek yedeğini döndürür. */
export function arkaBul(): DepoArka {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const t = '__avturas_deneme__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return window.localStorage;
    }
  } catch {
    /* erişim engellendi: yedeğe düş */
  }
  return (yedek ??= bellekArka());
}

function normalize(ham: unknown): DepoVerisi {
  const v = bos();
  if (!ham || typeof ham !== 'object') return v;
  const o = ham as Partial<DepoVerisi>;
  if (o.moduller && typeof o.moduller === 'object') {
    for (const [k, r] of Object.entries(o.moduller)) {
      if (!r || typeof r !== 'object') continue;
      v.moduller[k] = {
        basladi: Boolean(r.basladi),
        enIyi: typeof r.enIyi === 'number' ? r.enIyi : null,
        soruSayisi: typeof r.soruSayisi === 'number' ? r.soruSayisi : null,
        tamamlandi: Boolean(r.tamamlandi),
      };
    }
  }
  if (o.sinavlar && typeof o.sinavlar === 'object') {
    for (const [k, r] of Object.entries(o.sinavlar)) {
      if (!r || typeof r !== 'object') continue;
      v.sinavlar[k] = {
        enIyi: typeof r.enIyi === 'number' ? r.enIyi : null,
        soruSayisi: typeof r.soruSayisi === 'number' ? r.soruSayisi : null,
        gecti: Boolean(r.gecti),
      };
    }
  }
  return v;
}

export function oku(arka: DepoArka = arkaBul()): DepoVerisi {
  try {
    const ham = arka.getItem(DEPO_ANAHTARI);
    return ham ? normalize(JSON.parse(ham)) : bos();
  } catch {
    return bos();
  }
}

export function yaz(veri: DepoVerisi, arka: DepoArka = arkaBul()): boolean {
  try {
    arka.setItem(DEPO_ANAHTARI, JSON.stringify(veri));
    bildir();
    return true;
  } catch {
    return false;
  }
}

function guncelle(f: (v: DepoVerisi) => void, arka?: DepoArka): DepoVerisi {
  const v = oku(arka);
  f(v);
  yaz(v, arka);
  return v;
}

const bosModul = (): ModulKaydi => ({
  basladi: false,
  enIyi: null,
  soruSayisi: null,
  tamamlandi: false,
});

export function modulKaydi(anahtar: string, arka?: DepoArka): ModulKaydi {
  return oku(arka).moduller[anahtar] ?? bosModul();
}

export function baslandiIsaretle(anahtar: string, arka?: DepoArka): void {
  const mevcut = oku(arka).moduller[anahtar];
  if (mevcut?.basladi) return;
  guncelle((v) => {
    v.moduller[anahtar] = { ...(v.moduller[anahtar] ?? bosModul()), basladi: true };
  }, arka);
}

/** Mini sınav sonucunu kaydeder; en iyi puanı ve tamamlanma bilgisini korur. */
export function quizKaydet(
  anahtar: string,
  dogru: number,
  toplam: number,
  gecti: boolean,
  arka?: DepoArka,
): ModulKaydi {
  const v = guncelle((v) => {
    const r = v.moduller[anahtar] ?? bosModul();
    r.basladi = true;
    r.enIyi = r.enIyi === null ? dogru : Math.max(r.enIyi, dogru);
    r.soruSayisi = toplam;
    r.tamamlandi = r.tamamlandi || gecti;
    v.moduller[anahtar] = r;
  }, arka);
  return v.moduller[anahtar];
}

export function sinavKaydet(
  kurs: string,
  dogru: number,
  toplam: number,
  gecti: boolean,
  arka?: DepoArka,
): SinavKaydi {
  const v = guncelle((v) => {
    const r = v.sinavlar[kurs] ?? { enIyi: null, soruSayisi: null, gecti: false };
    r.enIyi = r.enIyi === null ? dogru : Math.max(r.enIyi, dogru);
    r.soruSayisi = toplam;
    r.gecti = r.gecti || gecti;
    v.sinavlar[kurs] = r;
  }, arka);
  return v.sinavlar[kurs];
}

export type ModulDurumu = 'baslanmadi' | 'devam' | 'tamamlandi';

export function durum(r: ModulKaydi | undefined): ModulDurumu {
  if (!r) return 'baslanmadi';
  if (r.tamamlandi) return 'tamamlandi';
  if (r.basladi || r.enIyi !== null) return 'devam';
  return 'baslanmadi';
}

/** Bir kursta tamamlanan modül sayısı. */
export function tamamlananSayisi(kurs: string, arka?: DepoArka): number {
  const onek = `${kurs}/`;
  return Object.entries(oku(arka).moduller).filter(
    ([k, r]) => k.startsWith(onek) && r.tamamlandi,
  ).length;
}

/** Verilen modüllerden henüz tamamlanmamış olanlar. Final sınavı bu liste boşsa açılır. */
export function kalanModuller(idler: string[], arka?: DepoArka): string[] {
  const { moduller } = oku(arka);
  return idler.filter((id) => !moduller[id]?.tamamlandi);
}

export function sifirla(arka: DepoArka = arkaBul()): void {
  try {
    arka.removeItem(DEPO_ANAHTARI);
    bildir();
  } catch {
    /* yok say */
  }
}

/** Aynı sayfadaki adaların birbirinden haberdar olması için. */
export const DEGISIM_OLAYI = 'avturas-ilerleme';

/** `f`yi hemen ve ilerleme her değiştiğinde (bu sayfa, başka sekme, geri tuşu) çağırır. */
export function ilerlemeyiIzle(f: () => void): () => void {
  const olaylar = [DEGISIM_OLAYI, 'storage', 'pageshow'];
  f();
  olaylar.forEach((o) => window.addEventListener(o, f));
  return () => olaylar.forEach((o) => window.removeEventListener(o, f));
}

function bildir() {
  try {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(DEGISIM_OLAYI));
  } catch {
    /* yok say */
  }
}
