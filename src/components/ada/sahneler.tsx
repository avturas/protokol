/** TikSec bileşeninde kullanılan hazır sahneler. Hepsi 400×260 görünüm kutusunda. */

export type SahneAdi = 'oturan-kisi' | 'bina-cephesi';

export const SAHNE_ACIKLAMA: Record<SahneAdi, string> = {
  'oturan-kisi':
    'Karşıdan, yani izleyici gözünden görülen ve masanın arkasında yüzü size dönük oturan bir kişi.',
  'bina-cephesi':
    'Sokaktan bakıldığında görülen bir bina cephesi. Kapının iki yanında birer bayrak direği var; direklerde henüz bayrak yok.',
};

export function Sahne({ ad }: { ad: SahneAdi }) {
  return ad === 'oturan-kisi' ? <OturanKisi /> : <BinaCephesi />;
}

function OturanKisi() {
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true" className="sahne-svg">
      <rect x="0" y="0" width="400" height="260" className="s-zemin" />
      {/* koltuk sırtı */}
      <rect x="150" y="60" width="100" height="120" rx="14" className="s-koltuk" />
      {/* gövde ve kollar */}
      <path d="M140 200 Q140 132 176 124 L224 124 Q260 132 260 200 Z" className="s-kisi" />
      <circle cx="200" cy="92" r="28" className="s-kisi" />
      {/* yüz: kişinin size baktığını gösterir */}
      <circle cx="190" cy="88" r="3" className="s-yuz" />
      <circle cx="210" cy="88" r="3" className="s-yuz" />
      <path d="M190 102 Q200 109 210 102" className="s-yuz-cizgi" />
      {/* masa */}
      <rect x="70" y="182" width="260" height="12" rx="3" className="s-masa" />
      <rect x="80" y="194" width="240" height="66" className="s-masa-on" />
      {/* isimlik */}
      <path d="M172 182 L176 162 L224 162 L228 182 Z" className="s-isimlik" />
    </svg>
  );
}

function BinaCephesi() {
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true" className="sahne-svg">
      <rect x="0" y="0" width="400" height="260" className="s-gok" />
      {/* bina */}
      <rect x="40" y="40" width="320" height="196" className="s-bina" />
      <rect x="40" y="30" width="320" height="14" className="s-bina-ust" />
      {[70, 130, 250, 310].map((x) => (
        <rect key={x} x={x} y="64" width="30" height="40" className="s-pencere" />
      ))}
      {/* kapı */}
      <rect x="170" y="150" width="60" height="86" className="s-kapi" />
      <rect x="150" y="128" width="100" height="16" rx="3" className="s-tabela" />
      {/* direkler */}
      <rect x="128" y="96" width="5" height="140" className="s-direk" />
      <circle cx="130.5" cy="94" r="5" className="s-direk" />
      <rect x="267" y="96" width="5" height="140" className="s-direk" />
      <circle cx="269.5" cy="94" r="5" className="s-direk" />
      {/* kaldırım */}
      <rect x="0" y="236" width="400" height="24" className="s-kaldirim" />
    </svg>
  );
}
