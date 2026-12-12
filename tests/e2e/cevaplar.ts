import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { Locator } from '@playwright/test';

/** Seçenekler karıştırıldığı için testler doğru cevabı metinden bulur: soru metni → doğru seçenek metni. */
const KLASOR = 'src/content/kurslar/protokol/moduller';
const sade = (s: string) => s.replace(/\s+/g, ' ').trim();

export const DOGRU = new Map<string, string>();
for (const dosya of readdirSync(KLASOR).filter((d) => d.endsWith('.mdx'))) {
  const metin = readFileSync(join(KLASOR, dosya), 'utf8');
  const on = metin.split(/^---$/m)[1];
  const veri = parse(on) as { quiz?: { soru: string; secenekler: string[]; dogru: number }[] };
  for (const q of veri.quiz ?? []) DOGRU.set(sade(q.soru), sade(q.secenekler[q.dogru]));
}

/** Kapsayıcıdaki soruyu bulup doğru (ya da istenirse yanlış) seçeneğe tıklar. */
export async function cevapla(soru: Locator, secenekler: Locator, dogruMu = true) {
  const metin = sade((await soru.innerText()).replace(/^\d+\.\s*/, ''));
  const dogru = DOGRU.get(metin);
  if (!dogru) throw new Error(`Soru havuzda yok: ${metin}`);
  const metinler = (await secenekler.locator('> span:last-child').allInnerTexts()).map(sade);
  const i = dogruMu ? metinler.indexOf(dogru) : metinler.findIndex((m) => m !== dogru);
  if (i < 0) throw new Error(`Seçenek bulunamadı: ${dogru}`);
  await secenekler.nth(i).click();
}
