import { useState } from 'react';
import './adalar.css';

export interface KontrolGrubu {
  baslik: string;
  maddeler: string[];
}

export interface KontrolListesiProps {
  baslik?: string;
  gruplar: KontrolGrubu[];
}

/** İşaretlenebilir ve tek tıkla panoya kopyalanabilen kontrol listesi. İşaretler kaydedilmez. */
export default function KontrolListesi({ baslik = 'Kontrol listesi', gruplar }: KontrolListesiProps) {
  const [isaret, setIsaret] = useState<Record<string, boolean>>({});
  const [durum, setDurum] = useState('');

  const metin = [
    baslik,
    '',
    ...gruplar.flatMap((g) => [g.baslik, ...g.maddeler.map((m) => `[ ] ${m}`), '']),
    'Kaynak: Avturas Protokol · protokol.avturas.com',
  ].join('\n');

  async function kopyala() {
    try {
      await navigator.clipboard.writeText(metin);
      setDurum('Liste panoya kopyalandı.');
    } catch {
      // Pano izni yoksa: metni seçilebilir alanda göster
      setDurum('Otomatik kopyalanamadı. Aşağıdaki metni seçip kopyalayın.');
    }
  }

  return (
    <div className="ada kontrol-listesi">
      <h3>{baslik}</h3>
      {gruplar.map((g, gi) => (
        <fieldset key={gi} className="kl-grup">
          <legend>{g.baslik}</legend>
          {g.maddeler.map((m, mi) => {
            const k = `${gi}-${mi}`;
            return (
              <label key={k} className="kl-madde">
                <input type="checkbox" checked={!!isaret[k]} onChange={(e) => setIsaret({ ...isaret, [k]: e.target.checked })} />
                <span>{m}</span>
              </label>
            );
          })}
        </fieldset>
      ))}
      <div className="satir">
        <button type="button" className="btn btn-ana" onClick={kopyala}>Listeyi kopyala</button>
        <span aria-live="polite" className="kl-durum">{durum}</span>
      </div>
      {durum.startsWith('Otomatik') && (
        <textarea className="kl-metin" readOnly value={metin} rows={10} onFocus={(e) => e.currentTarget.select()} aria-label="Kontrol listesi metni" />
      )}
    </div>
  );
}
