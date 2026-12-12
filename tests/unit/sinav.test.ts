import { describe, expect, it } from 'vitest';
import {
  karistir, sabitKaristir, seviyeKotalari, sikKaristir, sinavSec, tohumlu,
  type HavuzSorusu, type Seviye,
} from '../../src/lib/sinav';

function havuzUret(dagilim: Record<Seviye, number>, soruBasina = 4): HavuzSorusu[] {
  const h: HavuzSorusu[] = [];
  for (const [seviye, modulSayisi] of Object.entries(dagilim) as [Seviye, number][]) {
    for (let m = 0; m < modulSayisi; m++) {
      for (let q = 0; q < soruBasina; q++) {
        h.push({
          soru: `${seviye}-${m}-${q}`,
          secenekler: ['A', 'B', 'C', 'D'],
          dogru: q % 4,
          aciklama: '…',
          modul: `${seviye}-${m}`,
          modulBaslik: `${seviye} ${m}`,
          seviye,
        });
      }
    }
  }
  return h;
}

// Gerçek müfredat: 4 temel, 4 orta, 5 ileri modül × 4 soru = 52
const HAVUZ = havuzUret({ temel: 4, orta: 4, ileri: 5 });

describe('seviyeKotalari', () => {
  it('20 soruyu üç seviyeye dengeli böler', () => {
    const k = seviyeKotalari({ temel: 16, orta: 16, ileri: 20 }, 20);
    expect(k.temel + k.orta + k.ileri).toBe(20);
    expect(Math.max(k.temel, k.orta, k.ileri) - Math.min(k.temel, k.orta, k.ileri)).toBeLessThanOrEqual(1);
    expect(k.ileri).toBe(7); // artan, havuzu en büyük olana
  });
  it('havuzu yetmeyen seviyenin eksiği diğerlerine geçer', () => {
    const k = seviyeKotalari({ temel: 2, orta: 16, ileri: 20 }, 20);
    expect(k).toEqual({ temel: 2, orta: 9, ileri: 9 });
  });
  it('havuz toplamı istenenden azsa hepsini verir', () => {
    const k = seviyeKotalari({ temel: 3, orta: 2, ileri: 1 }, 20);
    expect(k).toEqual({ temel: 3, orta: 2, ileri: 1 });
  });
});

describe('sinavSec', () => {
  it('havuzdan 20 farklı soru seçer', () => {
    const s = sinavSec(HAVUZ, 20, tohumlu(1));
    expect(s).toHaveLength(20);
    expect(new Set(s.map((q) => q.soru)).size).toBe(20);
  });
  it('seviyeler dengelidir ve temelden ileriye sıralanır', () => {
    for (let tohum = 0; tohum < 50; tohum++) {
      const s = sinavSec(HAVUZ, 20, tohumlu(tohum));
      const say = { temel: 0, orta: 0, ileri: 0 };
      s.forEach((q) => say[q.seviye]++);
      expect(say.temel + say.orta + say.ileri).toBe(20);
      expect(Math.max(...Object.values(say)) - Math.min(...Object.values(say))).toBeLessThanOrEqual(1);
      const sira = s.map((q) => ['temel', 'orta', 'ileri'].indexOf(q.seviye));
      expect([...sira].sort()).toEqual(sira);
    }
  });
  it('bir seviyede her modülden soru gelir (yığılma olmaz)', () => {
    const s = sinavSec(HAVUZ, 20, tohumlu(7));
    const ileriModuller = new Set(s.filter((q) => q.seviye === 'ileri').map((q) => q.modul));
    expect(ileriModuller.size).toBe(5);
    const temelModuller = new Set(s.filter((q) => q.seviye === 'temel').map((q) => q.modul));
    expect(temelModuller.size).toBe(4);
  });
  it('şıklar karışsa da doğru cevap aynı metni gösterir', () => {
    const s = sinavSec(HAVUZ, 20, tohumlu(3));
    for (const q of s) {
      const asil = HAVUZ.find((h) => h.soru === q.soru)!;
      expect(q.secenekler[q.dogru]).toBe(asil.secenekler[asil.dogru]);
      expect([...q.secenekler].sort()).toEqual([...asil.secenekler].sort());
    }
  });
  it('aynı tohum aynı sınavı, farklı tohum farklı sınavı üretir', () => {
    const a = sinavSec(HAVUZ, 20, tohumlu(42)).map((q) => q.soru);
    const b = sinavSec(HAVUZ, 20, tohumlu(42)).map((q) => q.soru);
    const c = sinavSec(HAVUZ, 20, tohumlu(43)).map((q) => q.soru);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });
  it('havuzu değiştirmez', () => {
    const kopya = JSON.stringify(HAVUZ);
    sinavSec(HAVUZ, 20, tohumlu(5));
    expect(JSON.stringify(HAVUZ)).toBe(kopya);
  });
});

describe('karıştırma yardımcıları', () => {
  it('karistir bir permütasyon üretir', () => {
    const d = [1, 2, 3, 4, 5, 6];
    expect([...karistir(d, tohumlu(9))].sort()).toEqual(d);
  });
  it('sikKaristir doğru cevabı izler', () => {
    const q = { soru: 's', secenekler: ['a', 'b', 'c', 'd'], dogru: 2, aciklama: '' };
    for (let t = 0; t < 20; t++) {
      const k = sikKaristir(q, tohumlu(t));
      expect(k.secenekler[k.dogru]).toBe('c');
    }
  });
  it('sabitKaristir deterministiktir ve asla doğru sırayı vermez', () => {
    const o = ['Yoklama', 'Saygı duruşu', 'Divan', 'Gündem', 'Raporlar', 'Seçimler'];
    expect(sabitKaristir(o)).toEqual(sabitKaristir(o));
    for (const l of [['a', 'b'], ['x', 'y', 'z'], o]) {
      expect(sabitKaristir(l).some((v, i) => v !== i)).toBe(true);
    }
  });
});

describe('sabitSikKaristir', () => {
  it('deterministiktir ve doğru cevabı izler', async () => {
    const { sabitSikKaristir } = await import('../../src/lib/sinav');
    const q = { soru: 'Protokolün amacı?', secenekler: ['a', 'b', 'c', 'd'], dogru: 3, aciklama: '' };
    const a = sabitSikKaristir(q);
    expect(sabitSikKaristir(q)).toEqual(a);
    expect(a.secenekler[a.dogru]).toBe('d');
  });
});
