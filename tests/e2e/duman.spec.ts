import { expect, test, type Locator } from '@playwright/test';
import { cevapla } from './cevaplar';

/** Astro adası hidrasyon bitince `ssr` niteliğini kaldırır; ondan önce tıklamalar kaybolur. */
async function hazir(ada: Locator) {
  await ada.scrollIntoViewIfNeeded();
  await expect(ada.page().locator('astro-island', { has: ada }).first()).not.toHaveAttribute('ssr', /.*/);
}

async function miniSinaviCoz(sinav: Locator) {
  const kartlar = sinav.locator('.soru-karti');
  for (let i = 0; i < (await kartlar.count()); i++) {
    const k = kartlar.nth(i);
    await cevapla(k.locator('legend'), k.locator('.secenek'));
  }
}

// Duman testi: ana sayfa → 1. modül → uygulama → mini sınav → ilerleme ana sayfaya yansır
// → final sınavı → 16/20 → ad → belge önizleme → PDF indirme.
test('ana sayfadan modüle, quize ve ilerlemeye', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("Protokol: A'dan Z'ye");
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');

  await page.getByRole('link', { name: 'Baştan başla' }).click();
  await expect(page).toHaveURL(/\/protokol\/protokol-nedir\/$/);

  // TikSec: doğru bölge
  const tik = page.locator('.tik-sec');
  await hazir(tik);
  await tik.getByRole('button', { name: /Sizin solunuz/ }).click();
  await expect(tik.locator('.geri-bildirim')).toContainText('Doğru');

  // Mini sınav: 4/4
  const sinav = page.locator('.mini-sinav');
  await hazir(sinav);
  await miniSinaviCoz(sinav);
  await expect(sinav.locator('.sinav-sonuc')).toContainText('4/4 doğru. Modül tamamlandı!');

  await page.goto('/');
  const kart = page.locator('.modul-karti[data-anahtar="protokol/protokol-nedir"]');
  await expect(kart.locator('.durum')).toHaveText('Tamamlandı');
  await expect(kart.locator('.puan')).toHaveText('En iyi: 4/4');

  // Modüller bitmeden sınav kapalı: düğme yok, doğrudan adres de açmıyor
  const sinavDugmesi = page.getByRole('link', { name: 'Sınava gir' });
  await expect(sinavDugmesi).toBeHidden();
  await expect(page.locator('.cagri')).toContainText('1 / 18 modül tamamlandı');
  const idler = await page.locator('.modul-karti').evaluateAll((k) => k.map((e) => (e as HTMLElement).dataset.anahtar!));
  expect(idler).toHaveLength(18);
  await page.goto('/protokol/sinav/');
  await expect(page.locator('.final h2')).toContainText('Sınav henüz açık değil');
  await expect(page.locator('.final-kalan li')).toHaveCount(17);
  await expect(page.getByRole('button', { name: 'Sınavı başlat' })).toHaveCount(0);

  // 17 modül tamam: hâlâ kapalı. Sonuncusu bitince açılır.
  await page.evaluate((l) => {
    const v = JSON.parse(localStorage.getItem('avturas-egitim:v1')!);
    for (const id of l) v.moduller[id] = { basladi: true, enIyi: 4, soruSayisi: 4, tamamlandi: true };
    localStorage.setItem('avturas-egitim:v1', JSON.stringify(v));
  }, idler.slice(0, -1));
  await page.goto(`/${idler.at(-1)}/`);
  await expect(page.locator('.modul-gezinti').getByRole('link', { name: /Final sınavına gir/ })).toBeHidden();
  const sonSinav = page.locator('.mini-sinav');
  await hazir(sonSinav);
  await miniSinaviCoz(sonSinav);
  await expect(page.locator('.modul-gezinti').getByRole('link', { name: /Final sınavına gir/ })).toBeVisible();
  await expect(sonSinav.getByRole('link', { name: /final sınavına gir/ })).toBeVisible();
  await page.goto('/');
  await expect(sinavDugmesi).toBeVisible();

  // Final sınavı: tam 16 doğru, 4 yanlış → sınırda geçer
  await page.goto('/protokol/sinav/', { waitUntil: 'networkidle' });
  const final = page.locator('.final');
  await hazir(final);
  await final.getByRole('button', { name: 'Sınavı başlat' }).click();
  for (let i = 0; i < 20; i++) {
    await expect(final.locator('.sayac')).toContainText(`Soru ${i + 1} / 20`);
    await cevapla(final.locator('legend'), final.locator('.secenek'), i >= 4);
    await final.getByRole('button', { name: i === 19 ? 'Sınavı bitir' : 'Sonraki →' }).click();
  }
  await expect(final.locator('h2')).toHaveText('Tebrikler, sınavı geçtiniz!');
  await expect(final).toContainText('16/20 doğru');
  await expect(final.locator('.final-yanlislar summary')).toContainText('(4)');

  // Belge
  const ad = final.getByLabel('Belgede görünecek adınız ve soyadınız');
  await ad.fill('ayşe ılgaz');
  await final.getByRole('button', { name: 'Belgeyi oluştur' }).click();
  const belge = final.locator('.belge-kagit');
  await expect(belge.locator('.belge-ad')).toHaveText('AYŞE ILGAZ');
  await expect(belge).toContainText('16/20');
  await expect(belge).toContainText('18/18');
  await expect(belge).toContainText(/AVT-[2-9A-HJ-NP-Z]{6}/);
  await expect(belge).toContainText('resmî bir yeterlilik belgesi değildir');
  expect((await page.content()).toLocaleLowerCase('tr-TR')).not.toContain('sertifika');

  const [indirme] = await Promise.all([
    page.waitForEvent('download'),
    final.getByRole('button', { name: 'PDF indir' }).click(),
  ]);
  expect(indirme.suggestedFilename()).toBe('Avturas-Protokol-Katilim-Belgesi.pdf');
  const yol = await indirme.path();
  const { readFileSync } = await import('node:fs');
  expect(readFileSync(yol).subarray(0, 5).toString()).toBe('%PDF-');

  // Sonuç kaydedildi
  await page.reload();
  await hazir(page.locator('.final'));
  await expect(page.locator('.final')).toContainText('Önceki en iyi puanınız: 16/20 · geçtiniz');
});

test('oturma planı klavyeyle çözülür', async ({ page }) => {
  await page.goto('/protokol/oturma-duzeni/');
  const ada = page.locator('.ada.oturma');
  await hazir(ada);
  // doğru: izleyiciden soldan sağa 4-2-1-3-5 → kişi k, koltuk konum
  const konum: Record<number, number> = { 1: 2, 2: 1, 3: 3, 4: 0, 5: 4 };
  for (const [kisi, koltuk] of Object.entries(konum)) {
    await ada.locator('.kisi-karti').nth(Number(kisi) - 1).focus();
    await page.keyboard.press('Enter');
    await ada.locator('.koltuk').nth(koltuk).focus();
    await page.keyboard.press('Enter');
  }
  await ada.getByRole('button', { name: 'Kontrol et' }).click();
  await expect(ada.locator('.geri-bildirim').first()).toContainText('Kusursuz');
});

test('localStorage kapalıyken site çalışır', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } });
  });
  const hatalar: string[] = [];
  page.on('pageerror', (e) => hatalar.push(String(e)));
  await page.goto('/protokol/protokol-nedir/');
  const sinav = page.locator('.mini-sinav');
  await hazir(sinav);
  await miniSinaviCoz(sinav);
  await expect(sinav.locator('.sinav-sonuc')).toContainText('4/4');
  await page.goto('/protokol/sinav/');
  await expect(page.locator('.final')).toContainText('Tarayıcınız ilerlemeyi saklamıyor');
  expect(hatalar).toEqual([]);
});

test('telefonda yatay kaydırma yok', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const yol of ['/', '/protokol/protokol-nedir/', '/protokol/oturma-duzeni/', '/protokol/fotograf-duzeni/', '/protokol/makamda-oturma/', '/protokol/sinav/', '/protokol/kaynaklar/']) {
    await page.goto(yol);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(w, yol).toBeLessThanOrEqual(360);
  }
});
