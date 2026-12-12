/**
 * Dayanak (mevzuat) listesi. Modüllerin frontmatter'ındaki `dayanak` alanı bu
 * anahtarları kullanır. Linkler mevzuat.gov.tr'ye gider.
 *
 * Linklerin hepsi 12 Aralık 2026'da mevzuat.gov.tr'de doğrulandı.
 * `url` boşsa mevzuat.gov.tr ana sayfasına yönlendirilir
 * ve "mevzuat.gov.tr'de arayın" yazılır. Uydurma link koymayın.
 */
export interface Mevzuat {
  ad: string;
  /** Ör. "md. 14, 21, 96" */
  not?: string;
  url?: string;
}

const MB = 'https://www.mevzuat.gov.tr/mevzuat?';

export const MEVZUAT: Record<string, Mevzuat> = {
  'turk-bayragi-kanunu': {
    ad: '2893 sayılı Türk Bayrağı Kanunu',
    url: `${MB}MevzuatNo=2893&MevzuatTur=1&MevzuatTertip=5`,
  },
  'turk-bayragi-tuzugu': {
    ad: 'Türk Bayrağı Tüzüğü',
    url: `${MB}MevzuatNo=859034&MevzuatTur=2&MevzuatTertip=5`,
  },
  'tanitici-bayrak-yonetmeligi': {
    ad: 'Tanıtıcı Bayrakların Kullanma İznine ve Tescil İşlemlerine Ait Yönetmelik',
    url: `${MB}MevzuatNo=4635&MevzuatTur=7&MevzuatTertip=5`,
  },
  spk: {
    ad: '2820 sayılı Siyasi Partiler Kanunu',
    not: 'özellikle md. 14, 21, 96',
    url: `${MB}MevzuatNo=2820&MevzuatTur=1&MevzuatTertip=5`,
  },
  'secim-kanunu': {
    ad: '298 sayılı Seçimlerin Temel Hükümleri ve Seçmen Kütükleri Hakkında Kanun',
    not: 'özellikle md. 49, 50, 63, 65, 79; ilgili YSK kararları',
    url: `${MB}MevzuatNo=298&MevzuatTur=1&MevzuatTertip=4`,
  },
  'toren-yonetmeligi': {
    ad: 'Ulusal ve Resmî Bayramlar ile Mahalli Kurtuluş Günleri, Atatürk Günleri ve Tarihi Günlerde Yapılacak Tören ve Kutlamalar Yönetmeliği',
    url: `${MB}MevzuatNo=20123073&MevzuatTur=3&MevzuatTertip=5`,
  },
  'anitkabir-yonetmeligi': {
    ad: 'Anıtkabir Hizmetlerinin Yürütülmesine İlişkin Yönetmelik',
    not: 'md. 35',
    url: `${MB}MevzuatNo=84387&MevzuatTur=3&MevzuatTertip=5`,
  },
  'cbk-1': {
    ad: '1 Sayılı Cumhurbaşkanlığı Teşkilatı Hakkında Cumhurbaşkanlığı Kararnamesi',
    not: 'İdari İşler Başkanlığının görevleri',
    url: `${MB}MevzuatNo=1&MevzuatTur=19&MevzuatTertip=5`,
  },
  'resmi-yazisma-yonetmeligi': {
    ad: 'Resmî Yazışmalarda Uygulanacak Usul ve Esaslar Hakkında Yönetmelik',
    url: `${MB}MevzuatNo=2646&MevzuatTur=21&MevzuatTertip=5`,
  },
  'etik-yonetmeligi': {
    ad: 'Kamu Görevlileri Etik Davranış İlkeleri ile Başvuru Usul ve Esasları Hakkında Yönetmelik',
    not: 'hediye alma yasağı',
    url: `${MB}MevzuatNo=8044&MevzuatTur=7&MevzuatTertip=5`,
  },
  tck: {
    ad: '5237 sayılı Türk Ceza Kanunu',
    not: 'md. 133: kişiler arasındaki konuşmaların dinlenmesi ve kayda alınması',
    url: `${MB}MevzuatNo=5237&MevzuatTur=1&MevzuatTertip=5`,
  },
};

export const MEVZUAT_ANA = 'https://www.mevzuat.gov.tr/';

export function mevzuatBul(anahtar: string): Mevzuat {
  const m = MEVZUAT[anahtar];
  if (!m) throw new Error(`Bilinmeyen dayanak anahtarı: "${anahtar}" (src/data/mevzuat.ts)`);
  return m;
}

/** Sitenin son içerik güncellemesi; altbilgide gösterilir. */
export const SON_GUNCELLEME = '12 Aralık 2026';
