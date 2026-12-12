import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Kurslar: src/content/kurslar/<kurs>/kurs.yaml
 * Kimlik = klasör adı (ör. "protokol"). Yeni kurs için yeni klasör açmak yeterli.
 */
const kurslar = defineCollection({
  loader: glob({
    base: './src/content/kurslar',
    pattern: '*/kurs.yaml',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z.object({
    baslik: z.string(),
    altBaslik: z.string(),
    aciklama: z.string(),
    /** Ana sayfada öne çıkarılsın mı */
    oneCikan: z.boolean().default(false),
    /** Ana sayfadaki sıralama */
    sira: z.number().default(100),
    /** Final sınavında sorulacak soru sayısı */
    sinavSoruSayisi: z.number().int().positive().default(20),
    /** Belge başlığı (ör. "Protokol: A'dan Z'ye — Katılım Belgesi") */
    belgeBaslik: z.string(),
  }),
});

const soru = z.object({
  soru: z.string().min(1),
  secenekler: z.array(z.string().min(1)).min(2).max(6),
  /** Doğru şıkkın sırası, 0'dan başlar: ilk şık 0, ikinci şık 1 … */
  dogru: z.number().int().min(0),
  aciklama: z.string().min(1),
});

/**
 * Modüller: src/content/kurslar/<kurs>/moduller/NN-ad.mdx
 * Kimlik = "<kurs>/<ad>" (baştaki numara adresten atılır).
 */
const moduller = defineCollection({
  loader: glob({
    base: './src/content/kurslar',
    pattern: '*/moduller/*.mdx',
    generateId: ({ entry }) => {
      const [kurs, , dosya] = entry.split('/');
      return `${kurs}/${dosya.replace(/\.mdx$/, '').replace(/^\d+-/, '')}`;
    },
  }),
  schema: z
    .object({
      no: z.number().int().positive(),
      baslik: z.string(),
      seviye: z.enum(['temel', 'orta', 'ileri']),
      /** Tahmini süre, dakika */
      sure: z.number().int().positive(),
      ozet: z.string(),
      /** Henüz yazılmamış modüller için: true ise sayfada "hazırlanıyor" gösterilir */
      taslak: z.boolean().default(false),
      /** Dayanak listesi: src/data/mevzuat.ts içindeki anahtarlar */
      dayanak: z.array(z.string()).default([]),
      /** Dayanak listesinin altına eklenecek kısa not (isteğe bağlı) */
      dayanakNotu: z.string().optional(),
      quiz: z.array(soru).default([]),
    })
    .superRefine((m, ctx) => {
      if (!m.taslak && m.quiz.length !== 4) {
        ctx.addIssue({ code: 'custom', message: `Modül ${m.no}: mini sınav tam 4 soru olmalı` });
      }
      m.quiz.forEach((s, i) => {
        if (s.dogru >= s.secenekler.length) {
          ctx.addIssue({
            code: 'custom',
            message: `Modül ${m.no}, soru ${i + 1}: "dogru" (${s.dogru}) şık sayısından küçük olmalı`,
          });
        }
      });
    }),
});

export const collections = { kurslar, moduller };
