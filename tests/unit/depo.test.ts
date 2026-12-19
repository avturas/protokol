import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEPO_ANAHTARI, arkaBul, baslandiIsaretle, durum, kalanModuller, modulKaydi, oku, quizKaydet,
  sinavKaydet, sifirla, tamamlananSayisi, yaz, type DepoArka,
} from '../../src/lib/depo';

function sahteArka(): DepoArka & { veri: Map<string, string> } {
  const veri = new Map<string, string>();
  return {
    veri,
    getItem: (k) => veri.get(k) ?? null,
    setItem: (k, v) => void veri.set(k, v),
    removeItem: (k) => void veri.delete(k),
  };
}

describe('depo', () => {
  let a: ReturnType<typeof sahteArka>;
  beforeEach(() => { a = sahteArka(); });

  it('boş depo', () => {
    expect(oku(a)).toEqual({ moduller: {}, sinavlar: {} });
    expect(durum(modulKaydi('protokol/x', a))).toBe('baslanmadi');
  });

  it('kalan modüller: yalnızca listedeki tamamlanmamışlar', () => {
    quizKaydet('protokol/a', 4, 4, true, a);
    quizKaydet('protokol/b', 2, 4, false, a);
    quizKaydet('protokol/eski', 4, 4, true, a);
    expect(kalanModuller(['protokol/a', 'protokol/b', 'protokol/c'], a)).toEqual(['protokol/b', 'protokol/c']);
    expect(kalanModuller(['protokol/a'], a)).toEqual([]);
  });

  it('başlandı işareti "devam ediyor" yapar', () => {
    baslandiIsaretle('protokol/x', a);
    expect(durum(modulKaydi('protokol/x', a))).toBe('devam');
  });

  it('en iyi puan korunur, tamamlanma geri alınmaz', () => {
    quizKaydet('protokol/x', 3, 4, true, a);
    quizKaydet('protokol/x', 1, 4, false, a);
    const r = modulKaydi('protokol/x', a);
    expect(r.enIyi).toBe(3);
    expect(r.tamamlandi).toBe(true);
    expect(durum(r)).toBe('tamamlandi');
  });

  it('geçemeyen quiz "devam ediyor" bırakır', () => {
    quizKaydet('protokol/y', 2, 4, false, a);
    expect(durum(modulKaydi('protokol/y', a))).toBe('devam');
  });

  it('tamamlanan modülleri kursa göre sayar', () => {
    quizKaydet('protokol/a', 4, 4, true, a);
    quizKaydet('protokol/b', 3, 4, true, a);
    quizKaydet('protokol/c', 1, 4, false, a);
    quizKaydet('baska/a', 4, 4, true, a);
    expect(tamamlananSayisi('protokol', a)).toBe(2);
  });

  it('sınav kaydı en iyi puanı ve geçme bilgisini tutar', () => {
    sinavKaydet('protokol', 17, 20, true, a);
    const r = sinavKaydet('protokol', 12, 20, false, a);
    expect(r).toEqual({ enIyi: 17, soruSayisi: 20, gecti: true });
  });

  it('bozuk JSON ya da beklenmeyen veride çökmez', () => {
    a.veri.set(DEPO_ANAHTARI, '{bozuk');
    expect(oku(a)).toEqual({ moduller: {}, sinavlar: {} });
    a.veri.set(DEPO_ANAHTARI, JSON.stringify({ moduller: { x: 5, y: { enIyi: 'üç', tamamlandi: 1 } } }));
    expect(oku(a).moduller).toEqual({ y: { basladi: false, enIyi: null, soruSayisi: null, tamamlandi: true } });
  });

  it('getItem/setItem hata fırlatırsa çökmez', () => {
    const kotu: DepoArka = {
      getItem: () => { throw new Error('SecurityError'); },
      setItem: () => { throw new Error('QuotaExceeded'); },
      removeItem: () => { throw new Error('x'); },
    };
    expect(oku(kotu)).toEqual({ moduller: {}, sinavlar: {} });
    expect(yaz({ moduller: {}, sinavlar: {} }, kotu)).toBe(false);
    expect(() => quizKaydet('protokol/x', 4, 4, true, kotu)).not.toThrow();
    expect(() => sifirla(kotu)).not.toThrow();
  });

  it('sifirla tüm ilerlemeyi siler', () => {
    quizKaydet('protokol/a', 4, 4, true, a);
    sifirla(a);
    expect(oku(a)).toEqual({ moduller: {}, sinavlar: {} });
  });
});

describe('arkaBul', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('window yoksa bellek yedeğiyle çalışır', () => {
    const b = arkaBul();
    b.setItem('k', 'v');
    expect(b.getItem('k')).toBe('v');
  });

  it('localStorage erişimi engelliyse yedeğe düşer', () => {
    vi.stubGlobal('window', {
      get localStorage() { throw new Error('SecurityError'); },
      dispatchEvent: () => true,
    });
    const b = arkaBul();
    expect(() => b.setItem('k', 'v')).not.toThrow();
    expect(b.getItem('k')).toBe('v');
  });
});
