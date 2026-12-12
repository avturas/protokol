export interface Soru {
  soru: string;
  secenekler: string[];
  /** Doğru seçeneğin sırası (0'dan başlar) */
  dogru: number;
  aciklama: string;
}

/** Modülün tamamlanmış sayılması için gereken oran (4 soruda 3). */
export const MODUL_GECME_ORANI = 0.75;
/** Final sınavı geçme oranı (20 soruda 16). */
export const SINAV_GECME_ORANI = 0.8;

export interface Sonuc {
  dogru: number;
  toplam: number;
  /** Yanıtlanmamış soru sayısı */
  bos: number;
  gecti: boolean;
  /** Yanlış ya da boş bırakılan soruların sırası */
  yanlislar: number[];
}

export function gerekenDogru(toplam: number, oran: number): number {
  // Kayan nokta hatasına karşı küçük bir pay (0.8 * 20 = 16.000000000000004)
  return Math.ceil(toplam * oran - 1e-9);
}

/**
 * Cevapları puanlar. `cevaplar[i]` i. sorunun seçilen şıkkıdır; null/undefined boş demektir.
 */
export function puanla(
  sorular: Pick<Soru, 'dogru'>[],
  cevaplar: (number | null | undefined)[],
  oran = MODUL_GECME_ORANI,
): Sonuc {
  let dogru = 0;
  let bos = 0;
  const yanlislar: number[] = [];
  sorular.forEach((s, i) => {
    const c = cevaplar[i];
    if (c === null || c === undefined) {
      bos++;
      yanlislar.push(i);
    } else if (c === s.dogru) {
      dogru++;
    } else {
      yanlislar.push(i);
    }
  });
  const toplam = sorular.length;
  return {
    dogru,
    toplam,
    bos,
    gecti: toplam > 0 && dogru >= gerekenDogru(toplam, oran),
    yanlislar,
  };
}
