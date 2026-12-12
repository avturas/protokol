/**
 * Türk Bayrağı SVG parçaları (2893 sayılı Kanun ölçü oranlarına göre, gönder
 * kılıfı hariç). G = bayrağın eni (yüksekliği); boy 1,5 G.
 * Ay dış çemberi merkezi gönderden 0,5 G, çapı 0,5 G; iç çember merkezi 0,0625 G
 * içeride, çapı 0,4 G; yıldızın çevrel çemberi çapı 0,25 G.
 */
export interface BayrakParcasi {
  genislik: number;
  yukseklik: number;
  /** Ayı oluşturan iki daire ve yıldız çokgeni */
  dis: { cx: number; cy: number; r: number };
  ic: { cx: number; cy: number; r: number };
  yildiz: string;
}

export function bayrak(x: number, y: number, G: number): BayrakParcasi {
  const cy = y + G / 2;
  const dis = { cx: x + 0.5 * G, cy, r: 0.25 * G };
  const ic = { cx: x + 0.5625 * G, cy, r: 0.2 * G };
  const yR = 0.125 * G;
  // Yıldız merkezi gönderden ≈ 0,729 G (yaygın kullanılan referans çizimle aynı)
  const yCx = x + 0.7292 * G;
  const noktalar: string[] = [];
  for (let k = 0; k < 10; k++) {
    // bir ucu gönder tarafına (sola) bakar
    const aci = Math.PI + (k * Math.PI) / 5;
    const r = k % 2 === 0 ? yR : yR * 0.381966;
    noktalar.push(`${(yCx + r * Math.cos(aci)).toFixed(2)},${(cy + r * Math.sin(aci)).toFixed(2)}`);
  }
  return { genislik: 1.5 * G, yukseklik: G, dis, ic, yildiz: noktalar.join(' ') };
}
