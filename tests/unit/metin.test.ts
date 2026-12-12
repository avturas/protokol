import { describe, expect, it } from 'vitest';
import { adTemizle, belgeNo, buyukHarf, tarihMetni, yerelGun } from '../../src/lib/metin';

describe('Türkçe harf dönüşümü', () => {
  it('i/İ ve ı/I doğru dönüşür', () => {
    expect(buyukHarf('şükrü ılgaz iğdeli')).toBe('ŞÜKRÜ ILGAZ İĞDELİ');
  });
});

describe('tarih', () => {
  it('yerel gün UTC kaymasından etkilenmez', () => {
    // Yerel saatle gece yarısına yakın bir an
    const t = new Date(2026, 11, 31, 23, 59);
    expect(yerelGun(t)).toBe('2026-12-31');
  });
  it('Türkçe uzun tarih', () => {
    expect(tarihMetni(new Date(2026, 11, 12))).toBe('12 Aralık 2026');
  });
});

describe('belgeNo', () => {
  const t = new Date(2026, 11, 12, 10, 0);
  it('AVT-XXXXXX biçiminde', () => {
    expect(belgeNo('Ayşe Yılmaz', t)).toMatch(/^AVT-[2-9A-HJ-NP-Z]{6}$/);
  });
  it('aynı ad ve gün aynı numarayı verir; boşluk ve harf büyüklüğü fark etmez', () => {
    expect(belgeNo('Ayşe Yılmaz', t)).toBe(belgeNo('  ayşe   yılmaz ', new Date(2026, 11, 12, 22, 30)));
  });
  it('farklı ad ya da gün farklı numara verir', () => {
    expect(belgeNo('Ayşe Yılmaz', t)).not.toBe(belgeNo('Ayse Yilmaz', t));
    expect(belgeNo('Ayşe Yılmaz', t)).not.toBe(belgeNo('Ayşe Yılmaz', new Date(2026, 11, 13)));
  });
  it('adTemizle', () => {
    expect(adTemizle('  a   b ')).toBe('a b');
  });
});
