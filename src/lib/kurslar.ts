import { getCollection, type CollectionEntry } from 'astro:content';
import type { HavuzSorusu } from './sinav';

export type Kurs = CollectionEntry<'kurslar'>;
export type Modul = CollectionEntry<'moduller'>;

export const SEVIYE_ADI = { temel: 'Temel', orta: 'Orta', ileri: 'İleri' } as const;

export const kursKimligi = (m: Modul) => m.id.split('/')[0];
export const modulAdi = (m: Modul) => m.id.split('/')[1];
export const modulUrl = (m: Modul) => `/${m.id}/`;

export async function kurslariGetir(): Promise<Kurs[]> {
  const k = await getCollection('kurslar');
  return k.sort((a, b) => a.data.sira - b.data.sira);
}

export async function modulleriGetir(kurs: string): Promise<Modul[]> {
  const m = await getCollection('moduller', (e) => kursKimligi(e) === kurs);
  return m.sort((a, b) => a.data.no - b.data.no);
}

export function soruHavuzu(moduller: Modul[]): HavuzSorusu[] {
  return moduller
    .filter((m) => !m.data.taslak)
    .flatMap((m) =>
      m.data.quiz.map((q) => ({
        ...q,
        modul: m.id,
        modulBaslik: m.data.baslik,
        seviye: m.data.seviye,
      })),
    );
}
