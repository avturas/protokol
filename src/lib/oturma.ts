/**
 * Tek sıralı protokol düzeni.
 *
 * Dönüş: izleyicinin solundan sağına doğru her koltuğa oturacak kişinin
 * öndegelim numarası (1 = en kıdemli).
 *
 * Kural: en kıdemli ortaya oturur; sonra oturanlara göre ortanın sağı ve solu
 * dönüşümlü dolar. Oturanların sağı, izleyicinin solu demektir.
 *   5 kişi → 4 2 1 3 5
 *   6 kişi → 5 3 1 2 4 6  (1 numara orta eksenin, oturanlara göre sağındadır)
 */
export function protokolSirasi(n: number): number[] {
  if (!Number.isInteger(n) || n < 1) throw new Error('Kişi sayısı pozitif tam sayı olmalı');
  const koltuk = new Array<number>(n);
  if (n % 2 === 1) {
    const orta = (n - 1) / 2;
    koltuk[orta] = 1;
    for (let k = 2; k <= n; k++) {
      const adim = Math.floor(k / 2);
      // çift numaralar oturanların sağına (izleyicinin soluna)
      koltuk[k % 2 === 0 ? orta - adim : orta + adim] = k;
    }
  } else {
    const solEksen = n / 2 - 1; // eksenin izleyiciye göre solundaki koltuk
    const sagEksen = n / 2;
    for (let k = 1; k <= n; k++) {
      const adim = Math.floor((k - 1) / 2);
      // tek numaralar eksenin oturanlara göre sağına (izleyicinin soluna)
      koltuk[k % 2 === 1 ? solEksen - adim : sagEksen + adim] = k;
    }
  }
  return koltuk;
}

/**
 * Yerleşimi denetler. `yerlesim[i]`, izleyicinin solundan i. koltuğa konan kişinin
 * öndegelim numarasıdır (boşsa null). Dönüş: her koltuk için doğru mu.
 */
export function yerlesimDenetle(yerlesim: (number | null)[]): boolean[] {
  const beklenen = protokolSirasi(yerlesim.length);
  return yerlesim.map((kisi, i) => kisi === beklenen[i]);
}

export function yerlesimDogruMu(yerlesim: (number | null)[]): boolean {
  return yerlesimDenetle(yerlesim).every(Boolean);
}
