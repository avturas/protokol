# Protokol: A'dan Z'ye · Avturas

Bir siyasi parti içinde görev alan herkes için ücretsiz, interaktif protokol eğitimi.
Yayın adresi: **https://protokol.avturas.com**

- Üyelik, giriş ve sunucu yoktur. İlerleme yalnızca tarayıcının `localStorage`'ında tutulur.
- Statik site: [Astro](https://astro.build) + interaktif parçalar için React adaları + MDX içerik.
- GitHub Pages üzerinde, maliyet sıfır.

## Kurulum ve yerelde çalıştırma

Node.js 22.12 veya üstü gerekir (`.nvmrc` dosyası var: `nvm use`).

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # dist/ klasörüne statik çıktı
npm run preview    # derlenmiş siteyi yerelde aç
npm test           # birim testleri (Vitest)
npm run test:e2e   # duman testi: modül → quiz → sınav → belge (Playwright, 4329 portunda; ilk seferde: npx playwright install chromium)
npm run check      # TypeScript tip denetimi
```

## Klasör yapısı

```
src/
  content/
    kurslar/
      protokol/
        kurs.yaml                 ← kurs bilgileri (başlık, açıklama, belge başlığı)
        moduller/
          01-protokol-nedir.mdx   ← her modül bir dosya
          …
          18-kriz-yonetimi.mdx    ← şu an 18 modül: 6 temel, 7 orta, 5 ileri
    LICENSE                       ← içerik lisansı (CC BY-NC-SA 4.0)
  content.config.ts               ← içerik şeması (hatalı alanları derlemede yakalar)
  data/mevzuat.ts                 ← "Dayanak" listesi ve mevzuat.gov.tr linkleri
  components/
    ada/                          ← React adaları (Siniflandir, TikSec, OturmaPlani, …)
    mdx/                          ← MDX'te kullanılan bileşenler (Ders, SikHata, Ozet, …)
    sahne/                        ← statik SVG görseller
  lib/                            ← saf mantık: depo (localStorage), puanlama, oturma, sınav, metin, belge (PDF)
  pages/
    index.astro                   ← ana sayfa
    [kurs]/index.astro            ← kurs sayfası
    [kurs]/[modul].astro          ← modül sayfası
    [kurs]/sinav.astro            ← final sınavı
    [kurs]/kaynaklar.astro        ← kaynaklar
public/
  CNAME                           ← özel alan adı
  fonts/                          ← PDF belgesi için gömülen Noto Sans (OFL)
tests/
  unit/                           ← Vitest
  e2e/                            ← Playwright
```

## Yeni modül ekleme (kod bilmeden)

1. `src/content/kurslar/protokol/moduller/` klasörüne yeni bir dosya açın. Adı numarayla başlasın:
   `19-yeni-konu.mdx`. Adres `/protokol/yeni-konu/` olur (baştaki numara adrese girmez).
2. Dosyanın en üstüne, `---` çizgileri arasına modül bilgilerini yazın:

```yaml
---
no: 19
baslik: Yeni konu
seviye: orta            # temel | orta | ileri
sure: 10                # dakika
ozet: Kartta görünen bir cümlelik özet.
dayanak:                # src/data/mevzuat.ts içindeki anahtarlar
  - spk
dayanakNotu: İsteğe bağlı kısa not.
quiz:                   # tam 4 soru
  - soru: Soru metni?
    secenekler:
      - Birinci şık
      - İkinci şık
      - Üçüncü şık
      - Dördüncü şık
    dogru: 1            # doğru şıkkın sırası, 0'dan başlar (ilk şık 0, ikinci şık 1 …)
    aciklama: Cevaptan sonra gösterilecek açıklama.
---
```

3. Altına içeriği yazın. Kullanabileceğiniz hazır parçalar (içe aktarma gerekmez):

| Parça | Ne işe yarar |
|---|---|
| `<Ders baslik="…"> … </Ders>` | Kısa ders kartı |
| `<SikHata> … </SikHata>` | "Sık yapılan hata" kutusu |
| `<Ozet> - madde … </Ozet>` | Modül sonu özet kutusu |
| `<Cekince> … </Cekince>` | "Genel uygulama / tüzüğünüz esastır" notu |
| `<Uygulama> … </Uygulama>` | Etkileşimli bölümün başlığı |
| `<SiraSemasi kisi={5} />` | Statik oturma şeması (4·2·1·3·5) |
| `<Siniflandir kategoriler={[…]} ogeler={[…]} />` | Öğeleri kategorilere ayırma |
| `<TikSec sahne="oturan-kisi" secenekler={[…]} />` | Görselin sol/sağ yarısına tıklama |
| `<OturmaPlani turlar={[…]} />` | Tıkla seç, tıkla yerleştir oturma oyunu |
| `<OturmaPlani duzen="fotograf" turlar={[…]} />` | Aynı oyunun fotoğraf dizilişi (duranlar, fotoğrafçı karşıda) |
| `<MakamOdasi senaryolar={[…]} />` | Makam odasında (masa, misafir sandalyeleri, oturma grubu) yer seçimi |
| `<KontrolListesi gruplar={[…]} />` | İşaretlenebilir, panoya kopyalanabilir kontrol listesi |
| `<AracKoltugu senaryolar={[…]} />` | Kuşbakışı araçta koltuk seçimi |
| `<Sirala ogeler={[…]} />` | Yukarı/aşağı düğmeleriyle sıralama (öğeleri doğru sırayla yazın) |
| `<Eslestir ciftler={[…]} />` | Açılır listelerle eşleştirme |
| `<Senaryo adimlar={[…]} />` | Puanlı, dallanabilen senaryo |

Örnekler için `01-protokol-nedir.mdx`, `07-oturma-duzeni.mdx`, `08-fotograf-duzeni.mdx` ve
`11-makamda-oturma.mdx` dosyalarına bakın. Her
bileşenin alanları `src/components/ada/<Ad>.tsx` dosyasının başında açıklanmıştır.

Henüz yazılmamış bir modülü listede göstermek için frontmatter'a `taslak: true` ekleyin.

Modüldeki 4 quiz sorusu otomatik olarak final sınavı havuzuna da girer; sınav her denemede
havuzdan seviyeleri dengeli 20 soru seçer (geçme notu 16/20). Sınav, kurstaki bütün modüller
tamamlanmadan açılmaz; yeni modül eklerseniz sınava girmek için o modül de gerekir. Şıkların ekrandaki sırası
karıştırılır, o yüzden `dogru` değerini dosyadaki sıraya göre yazın.

Bir alanı yanlış yazarsanız (`seviye: orta-ust`, 3 soruluk quiz, `dogru: 4` gibi)
`npm run build` hangi dosyada neyin yanlış olduğunu söyleyerek durur.

## Yeni kurs ekleme

1. `src/content/kurslar/<kurs-adi>/kurs.yaml` dosyasını oluşturun (`protokol/kurs.yaml`'ı örnek alın).
2. `src/content/kurslar/<kurs-adi>/moduller/` klasörüne modülleri ekleyin.
3. Başka bir şey yapmanız gerekmez: `/<kurs-adi>/`, `/<kurs-adi>/<modul>/`,
   `/<kurs-adi>/sinav/` ve `/<kurs-adi>/kaynaklar/` sayfaları kendiliğinden oluşur.
   `oneCikan: true` olan kurs ana sayfada öne çıkar; diğerleri "Diğer kurslar" altında listelenir.

## Yayına alma: GitHub Pages ve alan adı

### 1. GitHub Pages

1. Repo → **Settings → Pages → Build and deployment → Source**: **GitHub Actions** seçin.
2. `main` dalına her push'ta `.github/workflows/deploy.yml` çalışır: testleri koşar, siteyi
   derler ve yayımlar. Elle tetiklemek için **Actions → Yayınla → Run workflow**.

### 2. Özel alan adı (protokol.avturas.com)

1. `public/CNAME` dosyasında `protokol.avturas.com` yazılıdır; derlemeyle birlikte yayımlanır.
2. avturas.com'un DNS yönetim panelinde bir kayıt ekleyin:

   | Tür | Ad (host) | Değer | TTL |
   |---|---|---|---|
   | CNAME | `protokol` | `avturas.github.io` | 3600 (veya varsayılan) |

   Değer, reponun sahibi olan GitHub hesabının ya da organizasyonunun `<ad>.github.io`
   adresidir.
3. Repo → **Settings → Pages → Custom domain** alanına `protokol.avturas.com` yazıp kaydedin.
   DNS yayıldıktan sonra (birkaç dakika ile birkaç saat) **Enforce HTTPS** kutusunu işaretleyin.
4. İsteğe bağlı ama önerilir: GitHub hesabı/organizasyonu ayarlarında **Pages → Verified
   domains** ile `avturas.com`'u doğrulayın; başkasının alt alan adınızı ele geçirmesini önler.

Özel alan adı kullanıldığı için `astro.config.mjs` içinde `base: '/'` ayarlıdır.

## Gizlilik

Site hiçbir kişisel veri toplamaz ve hiçbir yere veri göndermez. Çerez, analitik ya da
üçüncü taraf betik yoktur. İlerleme `localStorage`'da `avturas-egitim:v1` anahtarında durur;
tarayıcı verisini silmek ilerlemeyi de siler. Katılım Belgesi'ndeki ad yalnızca PDF'i
üretmek için tarayıcıda kullanılır, saklanmaz.

## Katılım Belgesi

Final sınavını geçen kişi adını yazar; belge tarayıcıda `pdf-lib` ile üretilir (sunucu yoktur).
Belgede: Avturas, kurs başlığı, ad, yerel tarih, puan, tamamlanan modül sayısı ve `AVT-XXXXXX`
referans numarası (ad + tarihten türetilir; doğrulama sistemi yoktur) bulunur. Belge resmî bir
yeterlilik belgesi değildir ve bunu dipnotunda söyler.

## Lisans

- Kod: [MIT](LICENSE)
- İçerik: [CC BY-NC-SA 4.0](src/content/LICENSE), atıf: "Avturas"
- Fontlar: Noto Sans, [SIL OFL 1.1](public/fonts/OFL.txt)

İletişim: me@avturas.com
