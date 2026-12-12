import { describe, expect, it } from 'vitest';
import { gerekenDogru, puanla, MODUL_GECME_ORANI, SINAV_GECME_ORANI } from '../../src/lib/puanlama';

const dort = [{ dogru: 0 }, { dogru: 1 }, { dogru: 2 }, { dogru: 3 }];

describe('puanla', () => {
  it('tam puan', () => {
    const s = puanla(dort, [0, 1, 2, 3]);
    expect(s).toMatchObject({ dogru: 4, toplam: 4, bos: 0, gecti: true, yanlislar: [] });
  });
  it('4 soruda 3 doğru geçer, 2 doğru geçmez', () => {
    expect(puanla(dort, [0, 1, 2, 0]).gecti).toBe(true);
    expect(puanla(dort, [0, 1, 0, 0]).gecti).toBe(false);
  });
  it('boş cevaplar yanlış sayılır ve listelenir', () => {
    const s = puanla(dort, [0, null, undefined, 3]);
    expect(s.dogru).toBe(2);
    expect(s.bos).toBe(2);
    expect(s.yanlislar).toEqual([1, 2]);
  });
  it('final sınavı: 20 soruda 16 geçer, 15 geçmez', () => {
    const sorular = Array.from({ length: 20 }, () => ({ dogru: 0 }));
    const cevap = (n: number) => sorular.map((_, i) => (i < n ? 0 : 1));
    expect(puanla(sorular, cevap(16), SINAV_GECME_ORANI).gecti).toBe(true);
    expect(puanla(sorular, cevap(15), SINAV_GECME_ORANI).gecti).toBe(false);
  });
  it('boş sınav geçmez', () => {
    expect(puanla([], []).gecti).toBe(false);
  });
});

describe('gerekenDogru', () => {
  it('kayan nokta hatasına karşı dayanıklı', () => {
    expect(gerekenDogru(20, SINAV_GECME_ORANI)).toBe(16);
    expect(gerekenDogru(4, MODUL_GECME_ORANI)).toBe(3);
    expect(gerekenDogru(10, 0.8)).toBe(8);
  });
});
