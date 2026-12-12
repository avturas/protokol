import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { BELGE_DIPNOTU, adGecerliMi, belgeBilgisi, belgePdf } from '../../src/lib/belge';

const girdi = {
  ad: '  şükrü   ılgaz iğdeli ',
  baslik: "Protokol: A'dan Z'ye — Katılım Belgesi",
  puan: 17,
  soruSayisi: 20,
  tamamlanan: 12,
  modulSayisi: 18,
  tarih: new Date(2026, 11, 12, 23, 30),
};

describe('belgeBilgisi', () => {
  it('Türkçe büyük harf, yerel tarih ve biçimler', () => {
    const b = belgeBilgisi(girdi);
    expect(b.ad).toBe('ŞÜKRÜ ILGAZ İĞDELİ');
    expect(b.tarih).toBe('12 Aralık 2026');
    expect(b.puan).toBe('17/20');
    expect(b.moduller).toBe('12/18');
    expect(b.no).toMatch(/^AVT-[2-9A-HJ-NP-Z]{6}$/);
    expect(b.dipnot).toBe(BELGE_DIPNOTU);
  });
  it('hiçbir metinde "sertifika" geçmez', () => {
    const b = belgeBilgisi(girdi);
    expect(JSON.stringify(b).toLocaleLowerCase('tr-TR')).not.toContain('sertifika');
  });
});

describe('adGecerliMi', () => {
  it('kısa, uzun ve harfsiz adları reddeder', () => {
    expect(adGecerliMi('A')).toBe(false);
    expect(adGecerliMi('   ')).toBe(false);
    expect(adGecerliMi('1234')).toBe(false);
    expect(adGecerliMi('x'.repeat(61))).toBe(false);
    expect(adGecerliMi('Ayşe Yılmaz')).toBe(true);
  });
});

describe('belgePdf', () => {
  it('Türkçe karakterli geçerli bir PDF üretir', async () => {
    const fontlar = {
      normal: readFileSync('public/fonts/NotoSans-Regular.ttf'),
      kalin: readFileSync('public/fonts/NotoSans-Bold.ttf'),
    };
    const bayt = await belgePdf(belgeBilgisi(girdi), fontlar);
    expect(new TextDecoder().decode(bayt.slice(0, 5))).toBe('%PDF-');
    const doc = await PDFDocument.load(bayt);
    expect(doc.getPageCount()).toBe(1);
    const [w, h] = [doc.getPage(0).getWidth(), doc.getPage(0).getHeight()];
    expect(w).toBeGreaterThan(h); // yatay
    expect(doc.getTitle()).toBe(girdi.baslik);
    expect(doc.getAuthor()).toBe('Avturas');
    // Font alt kümelendi: dosya iki tam fontun toplamından çok küçük olmalı
    expect(bayt.length).toBeLessThan(200_000);
  });
});
