import { describe, expect, it } from 'vitest';
import { protokolSirasi, yerlesimDenetle, yerlesimDogruMu } from '../../src/lib/oturma';

describe('protokolSirasi', () => {
  it('5 kişide izleyiciden bakınca 4-2-1-3-5', () => {
    expect(protokolSirasi(5)).toEqual([4, 2, 1, 3, 5]);
  });
  it('6 kişide izleyiciden bakınca 5-3-1-2-4-6', () => {
    expect(protokolSirasi(6)).toEqual([5, 3, 1, 2, 4, 6]);
  });
  it('küçük ve büyük sayılar', () => {
    expect(protokolSirasi(1)).toEqual([1]);
    expect(protokolSirasi(2)).toEqual([1, 2]);
    expect(protokolSirasi(3)).toEqual([2, 1, 3]);
    expect(protokolSirasi(4)).toEqual([3, 1, 2, 4]);
    expect(protokolSirasi(7)).toEqual([6, 4, 2, 1, 3, 5, 7]);
  });
  it('her numara tam bir kez yer alır', () => {
    for (let n = 1; n <= 15; n++) {
      expect([...protokolSirasi(n)].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    }
  });
  it('tekte 2 numara 1\'in oturanlara göre sağında; çiftte 1 eksenin sağında, 2 solunda', () => {
    // tek: 2, 1'in izleyiciye göre hemen solunda = oturanların sağı
    const t = protokolSirasi(5);
    expect(t.indexOf(2)).toBe(t.indexOf(1) - 1);
    // çift: 1 eksenin oturanlara göre sağında, 2 eksenin diğer yanında
    const c = protokolSirasi(6);
    expect(c.indexOf(1)).toBe(2);
    expect(c.indexOf(2)).toBe(3);
  });
  it('geçersiz girdide hata verir', () => {
    expect(() => protokolSirasi(0)).toThrow();
    expect(() => protokolSirasi(2.5)).toThrow();
  });
});

describe('yerlesimDenetle', () => {
  it('doğru yerleşimi kabul eder', () => {
    expect(yerlesimDogruMu([4, 2, 1, 3, 5])).toBe(true);
  });
  it('yanlış koltukları işaretler', () => {
    expect(yerlesimDenetle([2, 4, 1, 3, 5])).toEqual([false, false, true, true, true]);
  });
  it('boş koltuk yanlış sayılır', () => {
    expect(yerlesimDenetle([4, null, 1, 3, 5])).toEqual([true, false, true, true, true]);
    expect(yerlesimDogruMu([4, null, 1, 3, 5])).toBe(false);
  });
  it('izleyicinin sağını oturanın sağı sanan ayna yerleşim yanlıştır', () => {
    expect(yerlesimDogruMu([5, 3, 1, 2, 4])).toBe(false);
  });
});
