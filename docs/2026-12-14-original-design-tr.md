# Ajans — Tasarım Dokümanı

**Tarih:** 2026-12-14
**Durum:** onaya hazır — açık karar yok
**Kapsam:** iki proje — `ajans` (motor) ve `ofis` (görselleştirme)

> Bu doküman bir gözden geçirici mühendisten geçti. Onun sorularından
> kaynaklanan kararlar metin içinde *(yazarın kararı)* diye işaretli;
> cevaplanamayanlar §21'de.

---

## 1. Amaç ve neden

Bir proje fikri doğduğunda arada kaybolan şey, fikrin kendisi değil; onu
yapılabilir hale getiren yüz tane küçük araştırma. Hangi ülkede başlanmalı,
rakip ne kadara satıyor, hangi stack ne tutar, isim müsait mi, bu işin
regülasyonu var mı. Bunların hepsi yapılabilir işler ama hiçbiri tek başına
"başlamak" gibi hissettirmediği için proje boş bir sayfada bekler.

**Ajans bu boşluğu kapatır.** Tek cümlelik bir fikir girilir; karşılığında
birbirine bağlı, kaynaklı, çelişkileri işaretlenmiş bir proje haritası çıkar.
Hedef bir rapor üretmek değil; ertesi sabah ne yapacağını bilerek masaya
oturmak.

İkinci bir amaç daha var: bu sistem bitince sahibinin LinkedIn ve sosyal medya
hesaplarında paylaşılacak. Yani sadece çalışması değil, **kurulabilir ve
gösterilebilir** olması da gerekiyor.

### Kim için

Kendi projelerini kuran tek kişi. Müşteri işi değil; dolayısıyla çıktılar
"sunum kalitesinde" olmak zorunda değil, **karar verdirecek kalitede** olmak
zorunda.

---

## 2. Hedefler

1. Tek cümlelik bir istemden, bir projenin A–Z haritasını çıkarmak: pazar,
   rakip, ülke, isim, teknik, maliyet, pazarlama, lansman.
2. Çıktıyı Obsidian vault'unda birbirine bağlı notlar olarak bırakmak; proje
   hafızası oturumlar arası kalıcı olsun.
3. Neyin kanıt neyin tahmin olduğunu her notta açıkça ayırmak.
4. Mevcut 70 skill'in (ads-*, seo-*, geo-optimizer, apple-design,
   product-management) **bilgi birikimini** yeniden yazmadan kullanmak.
5. Tek komutla kurulabilir, versiyonlanabilir, paylaşılabilir olmak.
6. Tur 1'in **10-15 dakikada** bitmesi (panel hariç) — "boş sayfa felci" ilk
   turda ölmeli, ama ilk harita güvenilir olmalı.

## 3. Hedef olmayanlar

- Projeyi **yapmak**. Ajans blueprint üretir; kod yazmaz, reklam yayınlamaz,
  domain satın almaz.
- Müşteri/ajans işi yönetimi. Çoklu müşteri, teklif, faturalama yok.
- Gerçek zamanlı pazar verisi platformu olmak. Araştırma anlıktır.
- Obsidian'ın içinden çalışan bir eklenti olmak (bkz. §6 Yaklaşım C).
- **Mevcut denetim skill'lerinin işini yapmak.** `seo-audit`, `ads-audit`,
  `geo-optimizer` canlı site/hesap ister; ajans bunların çalışacağı ortamı
  hazırlar, yerlerine geçmez.

## 4. Karşı-hedefler

Bunlar olursa proje teknik olarak çalışsa bile **başarısızdır**:

- **Kendinden emin saçmalık.** Kaynaksız iddiaların kesin bilgi gibi yazılması.
  Güven rubriği (§8.2) bunun için var.
- **Okunmayan rapor.** 34 not üretip hiçbirinin okunmaması. Giriş kapısı tek
  bir `00-BRIEF.md` olmalı.
- **Her fikir için tam kadro.** Tur sistemi bunun için var.
- **Rakibi körü körüne taklit.** Fırsat Matrisi'ndeki "Tuzak" kategorisi
  bunun panzehiri.
- **Uydurma girdiyle beslenen skill.** Var olmayan bir siteyi denetleyen,
  var olmayan export'u okuyan bir skill, karşı-hedef 1'i endüstriyel ölçekte
  üretir. §9.1 bu yüzden var.

---

## 5. Kısıtlar

| Kısıt | Sonucu |
|---|---|
| Model bilgisi Mayıs 2026'da bitiyor | Her canlı veri web'den doğrulanmalı; doğrulanamayan düşük güven etiketlenir |
| `ads-*`/`seo-*` skill'lerinin çoğu API ister ve hepsi yetkilendirme bekliyor | Ajans API'siz de çalışır, o notlar `guven: dusuk` olur. Yetkilendirme kullanıcının işi (`/mcp`) |
| Obsidian kurulu değil | `brew install --cask obsidian`. Vault düz markdown olduğu için Obsidian olmasa da ajans çalışır |
| `semantic-similarity-rating` **PyPI'da yok** (doğrulandı: HTTP 404) | Kurulum git üzerinden ya da repo'nun kendi `ssr.py`'si ile (§12) |
| G2 / Trustpilot / Reddit otomatik çekime kapalı olabilir | Şikayet verisi çoğu zaman `orta` güveni geçemez; matris bunu açıkça gösterir (§11) |
| Tek kişilik proje | Ekip/işe alım ve yatırımcı/pitch ajanları bilerek kadroda yok |

---

## 6. Yaklaşımlar

### A — Yerel skill (`~/.claude/skills/ajans/`)

- **Artı:** En hızlısı; mevcut düzene birebir uyar; ek iskelet işi yok.
- **Eksi:** `~/.claude` kişisel yapılandırma. Paylaşım için elle kopyalama
  gerekir, sürüm yok, üçüncü kişi kuramaz. Gösterilecek repo çıkmaz.

### B — Plugin repo (`ajans-os`) ← **seçilen**

- **Artı:** A'nın yaptığı her şeyi yapar, üstüne paylaşılabilir ve
  versiyonlanabilir. Kalıp icat edilmiyor; `ecc` plugin'i
  (`~/.claude/plugins/cache/ecc/ecc/2.2.3/.claude-plugin/plugin.json`) birebir
  bu yapıyı kullanıyor.
- **Eksi:** ~1 saatlik ek iskelet (manifest, README, lisans, ekran görüntüsü).

### C — Obsidian merkezli (vault template + MCP)

- **Artı:** En "Obsidian-native" deneyim.
- **Eksi:** En kırılganı. MCP + iki Obsidian eklentisi bağımlılık zinciri.
  Obsidian zaten düz markdown klasörü olduğundan MCP'nin kazancı
  kırılganlığına değmiyor. **Elendi.**

### Seçim

**B.** Paylaşım şartı olmasaydı A seçilirdi; paylaşım şart olduğu an B, A'nın
üst kümesi. Obsidian MCP **kurulmayacak** *(yazarın kararı)*.

---

## 7. Dağıtım ve repo yapısı

```
ajans-os/                        (private, MIT)
├── .claude-plugin/
│   ├── plugin.json
│   └── marketplace.json
├── skills/ajans/SKILL.md        # orkestratör — tek giriş
├── agents/                      # 35 ajan, her biri tek .md
├── templates/
│   ├── vault/                   # boş vault iskeleti
│   └── not-sablonlari/
├── scripts/
│   ├── olay-yaz.js              # olay akışına satır ekler
│   ├── frontmatter-duzelt.js    # deterministik şema düzeltici
│   ├── kaynak-denetle.js        # deterministik kaynak sayımı
│   └── kur-vault.sh
├── hooks/hooks.json
├── README.md
└── LICENSE
```

`ofis` **ayrı repo** (`ajans-ofis`) *(yazarın kararı — gözden geçirici
`skills/ajans-ofis/` ile §16'nın çeliştiğini yakaladı; ağaçtan çıkarıldı)*.
`ajans-os` yalnızca olay akışını üretir, görüntülemez.

---

## 8. Vault yapısı

```
~/Obsidian/ADS-AI/               ← yol yapılandırılabilir (§8.3)
├── 00-Projeler/<proje-slug>/
│   ├── 00-BRIEF.md              ← tek giriş kapısı
│   ├── 10-Pazar/                rakipler/, ulkeler/, FIRSAT-MATRISI.md,
│   │                            MUSTERI-PANELI.md, TAM-SAM-SOM.md
│   ├── 20-Urun/                 isim, domain, konumlandırma, fiyat, MVP
│   ├── 30-Teknik/               stack, altyapı, maliyet, repo-listesi
│   ├── 40-Pazarlama/            kanallar, içerik, reklam, lansman
│   ├── 50-Kararlar/             ADR + çelişkiler (append-only)
│   └── 99-Kaynaklar/
└── 90-Kutuphane/                projeler arası tekrar kullanılan bilgi
```

`graphify-out/` **vault dışında** tutulur: `~/.ajans/graphify-out/<proje>/`
*(yazarın kararı — vault içinde olursa ikinci koşu kendi çıktısını yutar)*.

### 8.1 Not şeması

```yaml
---
proje: fatura-saas
ajan: rakip-avcisi
departman: istihbarat
tur: 1
tarih: 2026-12-14
guven: yuksek
kaynaklar: [https://...]
etiketler: [rakip, fiyatlandirma]
---
```

Notun sonundaki `## Notlarım` bölümü kullanıcıya aittir ve yeniden koşmada
**birebir korunur**; gerisi yeniden üretilir *(yazarın kararı)*.

### 8.2 Güven rubriği *(yazarın kararı)*

| Etiket | Şartı |
|---|---|
| `yuksek` | Birincil sayfa başarıyla çekildi ve iddia orada yazıyor |
| `orta` | Arama sonucu snippet'i, ikincil kaynak, ya da dolaylı çıkarım |
| `dusuk` | Model bilgisi; doğrulanmadı ya da kaynak erişilemedi |

Denetim **deterministik script**tir (`kaynak-denetle.js`): frontmatter şemasını
ve iddia başına kaynak işaretini sayar. Haiku ajan yerine script, çünkü sayma
işi yargı değil *(yazarın kararı — gözden geçiricinin önerisi)*.

### 8.3 Durum ve yapılandırma *(yazarın kararı)*

Taze bir oturum hiçbir şey hatırlamaz. İki dosya:

- `~/.ajans/config.json` — vault yolu, varsayılan model profili. İlk
  çalıştırmada vault yolu sorulur; üçüncü kişide de böyle çalışır.
- `~/.ajans/durum.json` — aktif proje, bulunulan tur, kapı kararı.
  `00-BRIEF.md` frontmatter'ında insan-okunur kopyası tutulur.

`/ajans derinlestir`, `durum`, `yenile`, `grafik` bu dosyayı okur; proje adı
verilirse o kazanır.

### 8.4 `90-Kutuphane` yaşam döngüsü *(yazarın kararı)*

Gözden geçirici haklı olarak "kimse yazmıyor, kimse okumuyor" dedi. Ortak
araştırmacı şablonuna iki zorunlu adım eklendi:

1. **Önce bak:** araştırmaya başlamadan `90-Kutuphane/` içinde konuyla ilgili
   not var mı. Varsa ve `tarih` 90 günden yeniyse, yeniden araştırma yapılmaz;
   `[[bağlantı]]` ile atıf yapılır.
2. **Sonra yaz:** projeye özgü olmayan bulgular (ülke profili, stack maliyeti,
   rakip kartı) kütüphaneye terfi ettirilir.

**Tazelik:** `tarih` 90 günden eskiyse not kullanılabilir ama `guven` bir
kademe düşer ve "yeniden doğrulanmalı" işareti alır.

---

## 9. Kadro — 35 ajan

Model ataması: **opus** = sentez ve yargı, **haiku** = mekanik toplama,
**sonnet** = geri kalan.

### 9.1 "Bilgi kaynağı" ne demek — kritik karar *(yazarın kararı)*

Dokuz ajan mevcut bir skill'e dayanıyor. Gözden geçirici bunun iki farklı
okuması olduğunu ve ikisinin çok farklı sistemler ürettiğini gösterdi.
**Karar: ajanlar skill'i çağırmaz; skill'in referans dosyalarını okur.**

Gerekçeler:

1. **Ev kalıbı bu.** `~/.claude/agents/` altındaki 32 ajanın **hiçbirinin**
   `tools:` listesinde `Skill` yok; hepsi `<skill>/references/*.md` dosyalarını
   `Read` ile okuyor (`audit-google.md`, `seo-sxo.md`).
2. **Dört skill var olmayan bir şeyi varsayıyor.** `ads-math` export ister,
   `apple-design` mevcut arayüzü *denetler*, `geo-optimizer` canlı site ister
   ve sert bir ön kontrolü vardır, `seo-cluster` canlı SERP ister. Ajansın
   koştuğu anda ortada ne site ne ürün ne hesap var. Bunlara uydurma girdi
   vermek karşı-hedef 1'in ta kendisi.
3. `ads-math`, `ads-plan`, `ads-competitor` zaten `user-invokable: false` —
   `ads` hub'ı üzerinden yönlendirilmek üzere tasarlanmışlar.

**Sonuç:** tablolardaki sütun "bilgi kaynağı"dır. Ajan oradan yöntem ve
kontrol listesi alır, çıktıyı kendisi üretir. Her ilgili notun sonuna
**"ürün/site hazır olduğunda şunu koştur"** satırı düşer (ör. `geo-optimizer`,
`seo-audit`) — ajans o skill'in yerine geçmez, zeminini hazırlar.

**Kurulum sonucu:** bu dokuz skill kişisel yapılandırmada ve
`product-management` plugin'inde yaşıyor, `ajans-os` içinde değil. README
bunları **isteğe bağlı bağımlılık** olarak ilan eder; yoksa ajan kendi
bilgisiyle çalışır ve notu `guven: dusuk` ile işaretleyip eksikliği yazar.
Temiz makine kurulumu (§20 AC7) böylece bozulmaz.

### İstihbarat (9 + 2 sentez)

| Ajan | Model | Tur | Bilgi kaynağı | Çıktı |
|---|---|---|---|---|
| `pazar-analisti` | sonnet | 1 | — | `10-Pazar/TAM-SAM-SOM.md` |
| `rakip-avcisi` | sonnet | 1 | — | `10-Pazar/rakipler/<rakip>.md` |
| `musteri-sesi` | sonnet | 1 | — | `10-Pazar/MUSTERI-SESI.md` |
| `pazar-secici` | sonnet | 1 | — | `10-Pazar/ULKE-SKORU.md` |
| `trend-avcisi` | haiku | 1 | — | `10-Pazar/TREND.md` |
| `meta-reklam-arsivi` | sonnet | 2 | — | `10-Pazar/META-REKLAM-ARSIVI.md` |
| `rakip-reklam-casusu` | haiku | 2 | `ads-competitor` referansları | `10-Pazar/RAKIP-REKLAMLARI.md` |
| `marka-mimari` | sonnet | 1 | — | `20-Urun/ISIM-VE-DOMAIN.md` |
| `is-modeli` | sonnet | 1 | — | `20-Urun/FIYATLANDIRMA.md` |
| `firsat-avcisi` | **opus** | 1.5 | — | `10-Pazar/FIRSAT-MATRISI.md` |
| `musteri-paneli` | sonnet | 1.5 | `synthetic-consumer-research` (§12) | `10-Pazar/MUSTERI-PANELI.md` |

### Strateji (5)

| Ajan | Model | Tur | Bilgi kaynağı | Çıktı |
|---|---|---|---|---|
| `konumlandirma-stratejisti` | **opus** | 2 | — | `20-Urun/KONUMLANDIRMA.md` |
| `finans-modelcisi` | sonnet | 2 | `ads-math` referansları | `20-Urun/BIRIM-EKONOMI.md` |
| `premortem-analisti` | **opus** | 2 | — | `50-Kararlar/PREMORTEM.md` |
| `moat-analisti` | sonnet | 2 | — | `20-Urun/SAVUNULABILIRLIK.md` |
| `regulasyon-analisti` | sonnet | 2 | — | `10-Pazar/REGULASYON.md` |

### 9.2 `meta-reklam-arsivi` — neden ayrı ajan

İlk tasarımda Meta Ads Library, `rakip-reklam-casusu`'nun üçte biriydi (Google
Transparency ve TikTok Creative Center ile birlikte). Ayrıldı, çünkü Meta'nın
arşivi diğer ikisinden **daha derin veri** veriyor ve hak ettiği iş yüzeysel
bir tarama değil:

- Rakibin **aktif reklam sayısı** ve yayın süreleri — uzun süredir dönen
  reklam, işe yarayan reklamdır; bu sinyal başka yerde yok
- **Kreatif formatları** (video / tek görsel / karusel) ve oranları
- **Açı ve mesaj analizi** — hangi acıyı vurguluyorlar, hangi teklifi öne
  koyuyorlar, hangi kanıtı kullanıyorlar
- **İniş sayfaları** — reklamdan nereye götürüyorlar, hangi teklifle
- AB/Türkiye reklamlarında **yayıncı platformu ve erişim bandı** verisi

Çıktısı doğrudan iki yere besleniyor: `FIRSAT-MATRISI.md` (uzun süredir dönen
reklam = doğrulanmış acı) ve `reklam-planci` (hangi açı doymuş, hangisi boş).
`rakip-reklam-casusu` artık yalnızca Google Transparency + TikTok Creative
Center'a bakıyor.

**Sınır:** Meta Ads Library otomatik taramaya her zaman izin vermez. Erişim
engellenirse not `guven: dusuk` ile işaretlenir ve kullanıcıya elle bakılacak
arama bağlantıları bırakılır — uydurma veri üretilmez.

### Marka & Ürün (3)

| Ajan | Model | Tur | Bilgi kaynağı | Çıktı |
|---|---|---|---|---|
| `urun-mimari` | sonnet | 2 | `product-management:write-spec` | `20-Urun/MVP-KAPSAMI.md` |
| `ux-mimari` | sonnet | 2 | — | `20-Urun/EKRANLAR.md` |
| `tasarim-yonu` | sonnet | 2 | `apple-design` referansları | `20-Urun/GORSEL-DIL.md` |

### Teknik (6)

| Ajan | Model | Tur | Bilgi kaynağı | Çıktı |
|---|---|---|---|---|
| `teknik-mimar` | **opus** | 2 | — | `30-Teknik/STACK.md` |
| `altyapi-mimari` | sonnet | 2 | — | `30-Teknik/ALTYAPI-VE-MALIYET.md` |
| `repo-avcisi` | haiku | 2 | — | `30-Teknik/REPO-LISTESI.md` |
| `entegrasyon-arastirmacisi` | sonnet | 2 | — | `30-Teknik/ENTEGRASYONLAR.md` |
| `guvenlik-mimari` | sonnet | 2 | — | `30-Teknik/GUVENLIK.md` |
| `devops-planci` | sonnet | 2 | — | `30-Teknik/DEVOPS.md` |

### Büyüme (8)

| Ajan | Model | Tur | Bilgi kaynağı | Çıktı |
|---|---|---|---|---|
| `kanal-stratejisti` | sonnet | 3 | — | `40-Pazarlama/KANALLAR.md` |
| `seo-stratejisti` | sonnet | 3 | `seo-cluster`, `seo-plan` referansları | `40-Pazarlama/SEO-MIMARISI.md` |
| `geo-stratejisti` | sonnet | 3 | `geo-optimizer` referansları | `40-Pazarlama/AI-GORUNURLUK.md` |
| `icerik-planci` | sonnet | 3 | `seo-content-brief` | `40-Pazarlama/ICERIK-TAKVIMI.md` |
| `reklam-planci` | sonnet | 3 | `ads-plan` referansları | `40-Pazarlama/REKLAM-PLANI.md` |
| `sosyal-medya-stratejisti` | sonnet | 3 | — | `40-Pazarlama/SOSYAL-MEDYA.md` |
| `lansman-planci` | sonnet | 3 | — | `40-Pazarlama/LANSMAN.md` |
| `satis-planci` | sonnet | 3 | — | `40-Pazarlama/SATIS.md` |

### Denetim (2) — her turun sonunda

| Ajan | Model | Çıktı |
|---|---|---|
| `celiski-denetcisi` | **opus** | `50-Kararlar/CELISKILER.md` |
| `kaynak-dogrulayici` | — (script) | `99-Kaynaklar/DENETIM.md` |

**Toplam: 35.** (`kaynak-dogrulayici` artık ajan değil script; kadro sayısı
kullanıcıya görünen isim listesi olarak korunuyor.)

---

## 10. Akış — tur sistemi

### `/ajans "<fikir>"` → Tur 1 · Keşif

**Süre ve derinlik bütçesi: 10-15 dakika, panel hariç** *(kullanıcı kararı)*.
Bu bütçe ajan başına şu anlama gelir:

- **4-6 arama.** Daha fazlası bütçeyi taşırır, daha azı `dusuk` güvene mahkûm eder.
- **Kritik iddialar birincil kaynaktan doğrulanır** (fiyat, pazar büyüklüğü,
  regülasyon, domain müsaitliği). Yan iddialar arama snippet'iyle yetinir.
- Beklenen dağılım: çoğu not `orta`, kritik olanlar `yuksek`. `dusuk` kalan
  her iddia `00-BRIEF.md`'nin "doğrulanmadı" bölümünde toplanır — gizlenmez,
  Tur 2'ye devredilir.

1. **Brief.** Orkestratör istemden çıkarım yapar, varsayımlarını yazar, en
   fazla **3 soru** sorar: bütçe aralığı, hedef pazar, geliştirmeyi kim yapacak.
2. **Dalga 1 (paralel, 7 ajan).**
3. **Dalga 2 (sentez, 2 ajan).** `firsat-avcisi` + `musteri-paneli`.
4. **Denetim.** `celiski-denetcisi` + `kaynak-denetle.js`.
5. **Karar kapısı.** `00-BRIEF.md` yazılır, tek soru: **gitmeye değer mi?**

### `/ajans derinlestir` → Tur 2 · Blueprint

15 ajan. Sadece Tur 1 "devam" ile bittiyse koşar. Konumlandırma
değiştiyse `musteri-paneli` ikinci kez koşar (§12'deki uyarıyla).

### `/ajans lansman` → Tur 3 · Lansman

8 büyüme ajanı. Ürün bitmeye yakın koşar.

### `/ajans "<fikir>" --full`

Üç turu arka arkaya koşturur, Tur 1 kapısını otomatik "devam" yapar ve bunu
`00-BRIEF.md`'ye not düşer *(yazarın kararı)*. **Varsayılan değildir.**

### Diğer

| Komut | İş |
|---|---|
| `/ajans durum` | Aktif proje, tur, yazılmış notlar |
| `/ajans yenile <ajan>` | Tek ajanı yeniden koşturur (`## Notlarım` korunur) |
| `/ajans grafik` | `graphify` koşturur: varsayılan tek proje + `90-Kutuphane`; `--tum-vault` ile hepsi |

---

## 11. Fırsat Matrisi

`firsat-avcisi`, üç notun kesişiminden üretir: `rakip-avcisi`, `musteri-sesi`,
`musteri-paneli`.

Tablo: `Rakip | Eksiği | Şikayet var mı? | Kanıt gücü | Bizim karşılığımız | Tür | Skor`

**Tür:** MVP · Konumlandırma · Yol haritası · **Tuzak** (rakip bunu tercihen
yapmamış; kopyalama).

**Skor** = (şikayet yoğunluğu × etki) ÷ uygulama maliyeti. Üç çarpan da
**1-5 rubriği**; ajan gerekçesini satırda yazar *(yazarın kararı)*. Şikayet
yoğunluğu sayılabiliyorsa sayıdan gelir, sayılamıyorsa rubrikten — hangisi
olduğu **Kanıt gücü** sütununda görünür. G2/Reddit çekilemezse o satır
`orta`yı geçemez ve bu gizlenmez.

**Ters bölüm:** `## Bize karşı kullanacakları silahlar` *(yazarın kararı)*.

**Bağlandığı yerler:** MVP → `urun-mimari`; Konumlandırma →
`konumlandirma-stratejisti`; tüm tablo → `seo-competitor-pages` için girdi.

---

## 12. Müşteri paneli (SSR)

**Karar: yeniden yazılmayacak, kurulacak.**
[`AryamanSi17/synthetic-consumer-research`](https://github.com/AryamanSi17/synthetic-consumer-research)
(MIT). Yöntem SSR, [arXiv 2510.08338](https://arxiv.org/abs/2510.08338)
(PyMC Labs + Colgate-Palmolive); 57 anket / 9.300 kişi, insan test-tekrar
güvenilirliğinin %90'ı, KS 0.88. Doğrudan "1-5 puan ver" yöntemi KS 0.26.

**Paketleme — düzeltildi.** `semantic-similarity-rating` PyPI'da **yok**
(doğrulandı: HTTP 404). `pymc-labs/semantic-similarity-rating` deposu var
(Apache-2.0). Repo'nun kendi `skills/synthetic-consumer-research/scripts/ssr.py`
dosyası SSR'ı zaten getiriyor; **PyPI bağımlılığı kurulmayacak**, repo'nun
kendi scriptleri kullanılacak *(yazarın kararı)*.

**Sınırlar** notun başına yazılır: marka/kimlik üzerinden satan ürünlerde
yanılır (Liquid Death); B2B nişlerde persona havuzu zayıftır. Skor tek başına
karar gerekçesi olamaz.

### 12.1 Nasıl koşar *(yazarın kararı — kullanıcı bu kararı yazara bıraktı)*

Repo iki moddan çalışabiliyor. **Seçilen: cevapları ajan kendi oturumunda
üretir, SSR skorlamasını repo'nun `ssr.py`'si yapar.**

Elenen alternatif, repo'nun varsayılanıydı: `simulate.py` her persona için ayrı
bir `claude` CLI oturumu açıyor — 100 persona × 2 cevap ≈ **200 iç içe oturum**.
Elenme gerekçeleri:

1. **Maliyet ve süre.** 200 iç içe oturum, Tur 1'in tüm bütçesinden fazlasını
   tek ajana harcatır.
2. **Yöntemin geçerliliği skorlamada, üretimde değil.** SSR'ı doğrulanmış
   kılan şey, serbest metni anlamsal benzerlikle Likert'e çevirmesi. Cevapların
   hangi süreçle üretildiği o doğrulamanın parçası değil.
3. **Tur 2 karşılaştırmasını ancak bu mod kurtarıyor.** Repo'da tohum (seed)
   belgelenmemiş; iki ayrı koşu arasındaki fark, konumlandırma
   değişikliğinden mi örnekleme gürültüsünden mi geldiği ayrılamaz. Cevap
   üretimi ajanın elindeyken **iki sürüm aynı persona kümesiyle tek geçişte**
   skorlanabilir — fark o zaman gerçekten konumlandırmanın farkı olur.
   Bu, elenen modda kolay yapılamıyordu.

### 12.2 Embeddings *(yazarın kararı)*

SSR skorlaması embeddings ister. Sağlayıcı `~/.ajans/config.json` içinde
yapılandırılır:

- Ortamda `OPENAI_API_KEY` varsa onu kullanır (kurulum gerektirmez, hızlı).
- Yoksa yerel model (`sentence-transformers`) **ilk panel koşusunda, açık
  onayla** kurulur — indirme boyutu küçük değil, sessizce yapılmaz.
- İkisi de yoksa **panel atlanır**, ajans çalışmaya devam eder ve
  `00-BRIEF.md`'ye "panel koşmadı, sebebi: embeddings sağlayıcısı yok" satırı
  düşer.

Panel bu yüzden **isteğe bağlı bileşendir**; temiz makine kurulumu (AC7) ona
bağlı değildir.

---

## 13. Denetim

`celiski-denetcisi` (opus) turun tüm notlarını okur, şu tip çelişkileri arar:
altyapı maliyeti ↔ fiyatlandırma, seçilen ülke ↔ seçilen kanal, MVP kapsamı ↔
lansman takvimi, Fırsat Matrisi MVP satırları ↔ `MVP-KAPSAMI.md`. Bulduğunu
`50-Kararlar/CELISKILER.md`'ye yazar, **kendiliğinden düzeltmez**.

`kaynak-denetle.js` (script) frontmatter şemasını ve kaynak oranını denetler.
Şema hatalarını `frontmatter-duzelt.js` deterministik olarak onarır;
onaramadığını rapora yazar *(yazarın kararı — AC2'nin "sıfır şema hatası"
şartı bu onarımdan sonra ölçülür)*.

---

## 14. Olay akışı — **gözden geçirici sonrası değişti**

### Dosya

`~/.ajans/olaylar/<proje>-<YYYYMMDD>.jsonl`; `~/.ajans/son.jsonl` en son koşuyu
gösterir.

### Kim yazar — karar değişti *(yazarın kararı)*

İlk tasarım orkestratörü birincil yazar yapıyordu. Gözden geçirici bunun
paralel dalgada çöktüğünü gösterdi: yedi ajan tek mesajda dağıtıldığında
orkestratör aralarında kod çalıştıramaz, yedi başlangıcı tek seferde yazar ve
**ajan başına süre hiç gözlemlenemez**. Bu da ofis'in tek varlık sebebini
("kim takıldı") yok eder.

**Yeni karar: zamanlamanın birincil kaynağı hook'lardır.**

| Kaynak | Yazdığı |
|---|---|
| Orkestratör (dağıtımdan önce) | `dalga_plani` — ajan → departman/tur/dalga/görev eşlemesi |
| `PreToolUse` · matcher `Task\|Agent` | `ajan_basladi` (gerçek zaman, `subagent_type`) |
| `PostToolUse` · matcher `Task\|Agent` | `ajan_bitti` (gerçek süre) |
| `PostToolUseFailure` · matcher `Task\|Agent` | `ajan_hata` |
| `SessionStart` / `Stop` | `oturum_basladi` / `oturum_bitti` |

> **Kurulumda düzeltildi (14.12.2026):** matcher başta yalnızca `Task` idi.
> Alt ajan aracı Claude Code CLI'da `Task`, masaüstü uygulamasında `Agent`
> olarak adlandırılıyor; `Task` tek başına bu uygulamada hiç ateşlenmiyordu.
> Gerçek `Agent` çağrısının girdi anahtarları oturum kaydından doğrulandı:
> `description`, `model`, `prompt`, `subagent_type`.

Ofis, `ajan_basladi`'yı `dalga_plani` ile eşleyerek departman ve görev metnini
bulur. **35 ajan dosyasına dokunulmaz** — bölümün baştan beri kaçınmak
istediği maliyet buydu.

Tüm hook'lar `"async": true` — ajansı yavaşlatmaz (`ecc` aynı kalıbı kullanıyor;
`PostToolUseFailure`'ın gerçek bir olay olduğu doğrulandı).

**Doğrulanacak:** hook stdin'inin alan adları ve eşleme için `tool_use_id`
taşıyıp taşımadığı. İlk hook yazılırken çıktı loglanıp netleştirilecek; eşleme
kurulamazsa sıralama ile eşlenir (aynı dalgada aynı sırayla dönerler).

### Şema (v1)

```jsonc
{"ts":"...","v":1,"olay":"oturum_basladi","oturum":"<id>","proje":"fatura-saas"}
{"ts":"...","v":1,"olay":"dalga_plani","tur":1,"dalga":1,
 "ajanlar":[{"ajan":"rakip-avcisi","departman":"istihbarat","model":"claude-sonnet-5-5",
             "gorev":"rakip kartları çıkarılıyor"}]}
{"ts":"...","v":1,"olay":"ajan_basladi","calisma_id":"<tool_use_id>","ajan":"rakip-avcisi"}
{"ts":"...","v":1,"olay":"ajan_bitti","calisma_id":"...","sure_sn":42.1,"durum":"basarili"}
{"ts":"...","v":1,"olay":"ajan_hata","calisma_id":"...","hata":"WebSearch timeout"}
{"ts":"...","v":1,"olay":"onay_bekleniyor","soru":"Tur 2'ye geçilsin mi?"}
{"ts":"...","v":1,"olay":"tur_bitti","tur":1}
```

---

## 15. graphify entegrasyonu

Her turun sonunda `/ajans grafik`, `graphify`'ı koşturur
(`--obsidian --obsidian-dir`, doğrulandı: `~/.claude/skills/graphify/SKILL.md:33`).
Çıktı vault dışına yazılır (§8). Varsayılan kapsam tek proje +
`90-Kutuphane`; `--tum-vault` hepsini tarar. Community detection akla
gelmeyen bağlantıları yüzeye çıkarır; `/graphify query` ile vault'a soru
sorulur.

---

## 16. İkinci proje — `ofis`

Ajansın olay akışını canlı izometrik ofis olarak gösteren yerel web
uygulaması. **Gözlemlenebilirlik panelidir.** Ayrı repo (`ajans-ofis`).

### Mimari — **3D'ye çevrildi**

`~/.ajans/son.jsonl` → küçük node sunucu (dosyayı izler, SSE yayınlar) →
tarayıcıda **three.js (r180, MIT, yerelde)** sahnesi.

İlk maket 2D canvas'tı; "daha gerçekçi ofis" isteği üzerine 3D'ye çevrildi
*(kullanıcı kararı)*. Sahne gerçek ölçülerde: oda 20 × 14 m, masa
1.45 × 0.72 × 0.73 m, insan 1.75 m. Perspektif kamera + yörünge kontrolü
(sürükle/tekerlek), gölgeli yön ışığı, pencereden gelen gün ışığı, tavan
panelleri.

**Tüm sanat prosedürel** — üçüncü parti varlık yok, hepsi kodla üretiliyor.
Bu bilinçli bir karar *(yazarın kararı)*: CC0 izometrik ofis paketi araştırdım,
masa + bilgisayar + karakter üçlüsünü lisansı net şekilde kapsayan paket
bulamadım; ayrıca tarayıcı önizlemesinin ağ erişimi olmayabiliyor, bu da uzak
varlıkları riskli kılıyor. Aynı işi yapan
[`pvella/agentic-corporation`](https://github.com/pvella/agentic-corporation)
da kredilerinde tüm sanatın prosedürel olduğunu yazıyor.

### Önceki çalışmalar — incelendi

| Repo | Lisans | Ne öğrenildi |
|---|---|---|
| [AgentSystemLabs/agent-office](https://github.com/AgentSystemLabs/agent-office) | MIT (★994) | Claude Code işçileri için 3D ofis; `blender/scripts/` mobilyayı kodla üretiyor. Olgunluk referansı |
| [pvella/agentic-corporation](https://github.com/pvella/agentic-corporation) | MIT | Prosedürel sanat kararı; ajan→masa eşlemesi |
| [remorses/grokhouse](https://github.com/remorses/grokhouse) | MIT | Davranış sözlüğü: uyuyan bot, düşünce balonu, bekleyen bot |
| [oslook/hermes-desktop-plugin-office-3d](https://github.com/oslook/hermes-desktop-plugin-office-3d) | MIT (★83) | Durum→poz eşlemesi (yazıyor / çay içiyor / çevrimdışı) |

**Kod kopyalanmadı**, yaklaşım öğrenildi. Hiçbirini doğrudan benimsemedik
çünkü hepsi farklı bir modeli görselleştiriyor (kalıcı "işçiler"), bizimki ise
dalgalar halinde dağıtılan geçici alt ajanlar.

### Kurallar

- **Masa boyutu modele göre:** opus 1.18×, sonnet 1.0×, haiku 0.84×
- **Patron** köşe ofiste kalıcı makam masası; **6 şef** adalarında kalıcı masa
- **35 ajan** subagent'tır, kalıcı masası yoktur — geçici hot-desk belirir,
  iş bitince kaybolur *(yazarın kararı)*
- **Aynı dalgada koşanlar** toplantı masasına oturur
- **Hata alan** kahve makinesine gider, kırmızı `!`
- **İşi biten** ~10 sn gezinir, sonra çıkar (süre ayarlanabilir)

### Sahnede ne var (`ofis/`, çalışır durumda)

Mobilya tamamen prosedürel: masa (tabla, kenar, metal ayak, kablo kanalı),
monitör (ayak, boyun, panel, ışıyan ekran — ekranda terminal/grafik/tablo/
doküman dokusu), klavye, fare, kupa, kağıt yığını, 5 ayaklı tekerlekli
ofis koltuğu, toplantı masası + dizüstüler, beyaz tahta (üstünde şema),
dosya dolabı, kahve makinesi + fincanlar, saksı bitkileri,
cam bölmeli patron odası, pencereler, süpürgelik, halı dokusu.

**Giriş kapısı** *(kullanıcı kararı)*: sol duvarda 1.5 × 2.2 m boşluk,
üstünde kiriş, çift kanatlı cam kapı (sol kanat açık duruyor), alüminyum
kasa, dikey kulplar, eşik ve paspas, üstünde ışıklı ÇIKIŞ tabelası.
Kapının dışına aydınlık bir koridor kondu — yoksa camdan kapkara bir
boşluk görünüyordu. Ajanlar bu kapıdan girip çıkıyor.

**Mola odası** *(kullanıcı kararı)*: langırt masası (yeşil saha, 8 çubuk,
oyuncu figürleri, kollar, skor sayacı, top), TV + medya ünitesi + oyun
konsolu + kumandalar, karşısında üç kişilik kanepe ve sehpa, kahve tezgâhı.
TV açık — ekranın ışığı odaya vuruyor.

**Beş mola aktivitesi**, toplam 17 yer: langırt (4), kanepede PlayStation (3),
kahve tezgâhı (3), karşılıklı sohbet (2 çift), telefona bakma (3).
Sohbete önce birinin yanına katılıyor, kimse yoksa yeni köşe açıyor.

Karakterler eklemli: kalça/gövde/omuz/dirsek/diz hiyerarşisi, üç saç stili,
altı ten tonu, departman renginde gömlek. **Oturur, yürür, yazı yazar,
langırt oynar, PlayStation oynar, kahve içer, sohbet eder, telefona bakar** —
yazarken kollar klavyede oynuyor, yürürken kol ve bacak salınıyor, langırtta
gövde savrulup kollar çubukları çeviriyor, konsolda kumanda elde
başparmaklar oynuyor, kahvede kupa ara ara ağza gidiyor, sohbette el
konuşmaya eşlik ediyor, telefonda baş öne eğiliyor, hata alınca kafa
düşüyor. Elde taşınan kumanda / kupa / telefon yalnız o pozda görünüyor.
Her karaktere ayrı bir tempo katsayısı verildi — yoksa 35 ajan aynı anda
aynı şekilde kıpırdıyordu *(kullanıcı geri bildirimi)*. Baş üstünde durum
lambası.

### Bulgular ve kararlar

1. **İzometrik/diorama doğru seçim.** 16 ajan sahadayken departman düzeyinde
   okunabilirlik iyi.
2. **İsim etiketleri üst üste biniyordu (2D maket).** Karar: etiket yalnızca
   hover/seçimde; sürekli görünen yalnızca durum lambası *(yazarın kararı)*.
3. **Boşta gezinme ve boş boş dikilme kaldırıldı** *(kullanıcı kararı)*.
   Artık işi biten ajan masasında birkaç saniye oyalanıyor, sonra ya
   doğrudan ofisten çıkıyor (~%28) ya da mola odasında beş aktiviteden
   birine gidiyor. **Boş yer yoksa dikilmiyor, doğrudan çıkıyor.**
4. **Üç gerçek hata yakalandı ve düzeltildi** *(kullanıcı bildirdi)*:
   - Şefler ve patron masalarına **sırtları dönük** oturuyordu. Sebep:
     oturtulurken `hedefRot` ayarlanmamıştı, dönüş yumuşatması her kare
     onları 0'a çeviriyordu. Ekranda ölçülerek bulundu (`rot=0`,
     `masaRot=3.142`).
   - Koltukların sırtlığı masaya dönüktü; koltuk, oturan kişiyle aynı
     açıda durmalıydı.
   - Oturma mesafesi 0.95 m ile çok uzaktı, eller klavyeye ulaşmıyordu.
     0.64 m'ye çekildi, omuz/dirsek açıları önkol yatay olacak şekilde
     yeniden hesaplandı (eller tam masa yüksekliğinde).
5. **Kalabalık üç adımda çözüldü.** Yürüyenler birbirini itiyor, herkesin
   koridorda kendi şeridi var, kapıya kişiye özel noktadan gidiyor; dalgalar
   1 sn aralıkla gönderiliyor ve işi bitenler masadan hemen fırlamıyor.
   Ölçüm: aynı anda yürüyen sayısı 22'den 13'e indi.
4. **Masa boyutu modele göre** uygulandı: opus 1.14×, sonnet 1.0×, haiku 0.88×.
   Alt ajanların kalıcı masası yok; boş masaya oturur, kalkınca masa boşalır.
   Masa kalmazsa toplantı masasına geçer.
5. İlk 2D makette iki gerçek hata yakalandı ve düzeltildi: departmansız
   aktörde `wander()` çökmesi; tıklama hit alanının figürün altına düşmesi.

### Bilinen eksikler

- **Mobilya çarpışması yok** — ajanlar masanın, kanepenin içinden geçebiliyor.
  Yürüyenler birbirini itiyor (koridorda üst üste binmeyi bu çözdü) ama
  mobilya hesaba katılmıyor.
- Yüzler basit (göz var, ağız/burun yok).
- Oturan karakter koltuğu geriye itmiyor.
- ~~**Olaylar hâlâ sahte.**~~ **Kurulumda kapatıldı (14.12.2026):**
  `js/akis.js` eklendi, ofis `~/.ajans/son.jsonl` akışını SSE üzerinden
  dinliyor. İlk gerçek olay geldiğinde maket senaryosu susuyor. Sunucuda
  üç hata çıktı ve düzeltildi: açılışta biriken satırlar istemci yokken
  yayınlanıp kayboluyordu, dosya sıfırlanınca akış sessizce kesiliyordu,
  dosya sonradan oluşursa hiç izlenmiyordu.

### Sıra

`ajans` önce. Olay şeması (§14) birinci projede uygulanır.

---

## 17. Bağımlılıklar ve kurulum sırası

1. `brew install --cask obsidian`
2. Vault: `templates/vault/` iskeleti hedef dizine açılır, yol
   `~/.ajans/config.json`'a yazılır
3. `ajans-os` (private) + `/plugin marketplace add <kullanıcı>/ajans-os`
4. `synthetic-consumer-research` kurulur — **kendi scriptleriyle**, PyPI
   paketi yok (§12). Embeddings sağlayıcısı `~/.ajans/config.json`'a yazılır;
   yoksa panel atlanır
5. 35 ajan dosyası yazılır
6. `/ajans "<örnek fikir>"` ile uçtan uca test

**İsteğe bağlı bağımlılıklar** (yoksa ilgili ajan `guven: dusuk` ile çalışır):
`ads-math`, `ads-plan`, `ads-competitor`, `apple-design`, `geo-optimizer`,
`seo-cluster`, `seo-plan`, `seo-content-brief`, `product-management`.

**Kullanıcının yapması gerekenler:** `/mcp` üzerinden DataForSEO / Ahrefs /
SimilarWeb yetkilendirmesi; repo'yu public'e çevirme kararı.

---

## 18. Riskler

| Risk | Etki | Azaltma |
|---|---|---|
| API'siz araştırma yüzeysel kalır | Orta | Güven rubriği; `00-BRIEF.md`'de "düşük güvenli notlar" bölümü |
| 35 ajan çok token harcar | Yüksek | Tur sistemi; `--full` varsayılan değil; ajan başına 4-6 arama sınırı (§10) |
| Paralel ajanlar çelişkili not üretir | Orta | `celiski-denetcisi`; çelişki gizlenmez |
| Hook eşlemesi `tool_use_id` taşımazsa | Orta | Sıralama ile eşleme (§14) |
| Müşteri paneli yanıltır | Orta | Sınırlar notun başında; skor tek başına karar gerekçesi olamaz |
| Embeddings sağlayıcısı yok | Düşük | Panel atlanır, ajans çalışır, sebebi `00-BRIEF.md`'ye yazılır (§12.2) |
| Şikayet verisi çekilemez | Orta | "Kanıt gücü" sütunu gerçeği gösterir; matris süslenmez |
| `90-Kutuphane` bayatlar | Düşük | 90 gün tazelik kuralı (§8.4) |

---

## 19. Builder'a bırakılanlar

- Her ajanın prompt metninin tam yazımı (şablon ve çıktı yolu sabit)
- `00-BRIEF.md` şablonunun tipografik düzeni
- Ofis sunucusunun portu ve SSE yeniden bağlanma davranışı
- Sprite/görsel varlık seçimi (basit şekillerle başlanacak)
- Olay dosyası rotasyon/temizleme politikası
- Ülke skorlama formülünün ağırlıkları

---

## 20. Kabul kriterleri

1. `/ajans "<tek cümle>"` → **10-15 dakikada** (panel hariç) `00-BRIEF.md` +
   en az 9 not.
2. `frontmatter-duzelt.js` sonrası `kaynak-denetle.js` sıfır şema hatası bulur.
3. Fırsat Matrisi en az bir satırı **Tuzak** olarak işaretler.
4. `celiski-denetcisi` en az bir gerçek çelişki yakalar ya da "çelişki yok"
   gerekçesini yazar.
5. `graphify` koşar ve `/graphify query` cevap verir.
6. `~/.ajans/son.jsonl` tam bir tur için geçerli olay akışı içerir ve
   **ajan başına süre** taşır.
7. Temiz makinede `/plugin marketplace add` kurulumu çalışır; isteğe bağlı
   skill'ler yokken ajans düşük güvenle çalışmaya devam eder.

---

## 21. Gözden geçirici sonrası karar kaydı

Tasarım bir mühendis gözden geçiriciden geçti. Yedi önemli boşluk çıktı;
hepsi kapatıldı.

| # | Soru | Karar | Nerede |
|---|---|---|---|
| 1 | "Skill sarmalamak" ne demek — çağırmak mı, referansını okumak mı? | **Referansını okumak.** Ev kalıbı bu; ayrıca dört skill var olmayan bir siteyi/export'u varsayıyor | §9.1 |
| 2 | Panel nasıl koşsun, embeddings nereden? | Ajan üretir, script skorlar; embeddings yapılandırılabilir, panel isteğe bağlı bileşen | §12.1, §12.2 |
| 3 | Paralel dalgada olayları kim yazar? | **Karar tersine çevrildi:** zamanlama hook'lardan, anlam orkestratörden | §14 |
| 4 | Tur 1 süre/derinlik bütçesi? | 10-15 dk (panel hariç), ajan başına 4-6 arama — *kullanıcı kararı* | §10 |
| 5 | Proje durumu nerede yaşar? | `~/.ajans/config.json` + `~/.ajans/durum.json` | §8.3 |
| 6 | `guven: yuksek` ne demek, matris skoru nereden? | Üç kademeli rubrik; skor 1-5 rubriği + "Kanıt gücü" sütunu; denetim script | §8.2, §11 |
| 7 | `90-Kutuphane`'ye kim yazar, ne bayatlar? | "Önce bak, sonra yaz" ortak şablona girdi; 90 gün tazelik kuralı | §8.4 |

Ayrıca kapatılan küçükler: yeniden koşmada `## Notlarım` korunur (§8.1);
`ofis` ayrı repo (§7); AC2 onarımı deterministik script (§13);
`graphify-out/` vault dışına alındı (§8).

**Düzeltilen iki olgusal hata:** `semantic-similarity-rating` PyPI'da yok
(HTTP 404 ile doğrulandı) — repo'nun kendi `ssr.py`'si kullanılacak;
`skills/ajans-ofis/` ağaçtan çıkarıldı.
