# Ajans

Tek cümlelik bir proje fikrini 35 ajanlık bir araştırma ajansına dağıtır ve
sonucu Obsidian'da birbirine bağlı notlar olarak teslim eder.

```
/ajans "KOBİ'ler için e-fatura yönetim SaaS'ı"
```

10-15 dakika sonra elinizde pazar büyüklüğü, 5-8 rakip kartı, müşteri
şikayetlerinden çıkarılmış acı listesi, ülke skoru, isim ve domain adayları,
fiyat yapısı ve bir **Fırsat Matrisi** olur. Boş sayfa gitmiştir.

## Neden

Yeni bir projeye başlarken asıl engel bilgisizlik değil, **sıralama**. Hangi
soruyu önce soracağını bilmemek. "KOBİ'ler için e-fatura SaaS'ı yapayım"
cümlesiyle ilk satır arasında kırk tane cevaplanmamış soru var ve hiçbiri tek
başına zor değil — hepsi birden zor.

Ajans o kırk soruyu paralel çalışan ajanlara dağıtır. Her ajanın tek bir işi,
tek bir çıktı dosyası ve açık bir güven etiketi vardır.

## En önemli kural: uydurmaz

Her not bir **güven etiketi** taşır:

| Etiket | Ne demek |
|---|---|
| `yuksek` | Birincil sayfa çekildi, iddia orada yazıyor |
| `orta` | Arama snippet'i, ikincil kaynak ya da dolaylı çıkarım |
| `dusuk` | Model bilgisi; doğrulanmadı ya da kaynağa erişilemedi |

Bir ajan kaynağa erişemediyse **boş bırakır ve bunu yazar**. Erişilemeyen bir
fiyat sayfası, uydurulmuş bir fiyattan iyidir — ikincisi sizi yanlış karara
götürür ve yanlış olduğunu göremezsiniz.

Denetim bir ajan değil, **script**: `kaynak-denetle.js` her notun güven
etiketini kaynak durumuyla karşılaştırır. `guven: yuksek` yazıp hiç kaynak
göstermeyen not ağır bulgu olarak raporlanır. Bu iş deterministik olduğu için
model yargısına bırakılmadı.

## Fırsat Matrisi

Ajansın en çok işe yarayan çıktısı. Rakiplerin eksiklerini müşteri
şikayetleriyle kesiştirir:

`Rakip | Eksiği | Şikayet var mı? | Kanıt gücü | Bizim karşılığımız | Tür | Skor`

**Tür** sütunu dört değerden biri: `MVP` · `Konumlandırma` · `Yol haritası` ·
**`Tuzak`**.

`Tuzak` en önemlisi: rakip onu **bilerek** yapmamıştır. Kopyalamak hata olur.
Matrisin ayrıca bir ters bölümü var — *"Bize karşı kullanacakları silahlar"* —
çünkü tek taraflı rakip analizi kendini kandırmaktır.

## Kadro

35 ajan, 6 departman:

| Departman | Ajan | İş |
|---|---|---|
| **İstihbarat** | 11 | Pazar, rakip, müşteri sesi, ülke, trend, reklam arşivi, isim, fiyat, fırsat matrisi, sentetik panel |
| **Strateji** | 5 | Konumlandırma, birim ekonomi, premortem, savunulabilirlik, regülasyon |
| **Marka & Ürün** | 3 | MVP kapsamı, ekranlar, görsel dil |
| **Teknik** | 6 | Stack, altyapı ve maliyet, repo araştırması, entegrasyonlar, güvenlik, devops |
| **Büyüme** | 8 | Kanal, SEO, AI görünürlük, içerik, reklam, sosyal medya, lansman, satış |
| **Denetim** | 2 | Çelişki denetimi, kaynak doğrulama (script) |

Modeller işe göre seçilir: sentez ve yargı isteyen beş ajan `opus`, mekanik
toplama yapan üçü `haiku`, gerisi `sonnet`.

## Üç tur

```
/ajans "<fikir>"       →  Tur 1 · Keşif      ·  9 ajan  ·  10-15 dk
/ajans derinlestir     →  Tur 2 · Blueprint  ·  15 ajan
/ajans lansman         →  Tur 3 · Lansman    ·  8 ajan
```

Her turun sonunda bir **karar kapısı** var. Tur 1'inki tek soru:
*gitmeye değer mi?* Cevap "hayır"sa iki tur ve bir sürü token harcanmamış
olur — ajansın sessiz faydası budur.

`--full` üçünü arka arkaya koşar ve kapıyı otomatik geçer; bunu da
`00-BRIEF.md`'ye yazar, görünmez kalmaz.

## Sentetik müşteri paneli

Ürün fikrini 50-100 sentetik personaya sorar: kaçı alır, kaçı almaz, neden.
Yöntem **SSR** (Semantic Similarity Rating) — serbest metin cevapları anlamsal
benzerlikle Likert ölçeğine çeviriyor. Doğrudan "1-5 puan ver" demekten çok
daha güvenilir (KS 0.88 — 0.26).

Kaynak: [arXiv 2510.08338](https://arxiv.org/abs/2510.08338) (PyMC Labs +
Colgate-Palmolive), 57 anket / 9.300 kişi üzerinde insan test-tekrar
güvenilirliğinin %90'ı.

Skorlama [AryamanSi17/synthetic-consumer-research](https://github.com/AryamanSi17/synthetic-consumer-research)
(MIT) reposunun kendi `ssr.py` scriptiyle yapılır.

**Panelin sınırları notun en başında yazar, sonunda değil:** marka ve kimlik
üzerinden satan ürünlerde yanılır, B2B nişlerde persona havuzu zayıftır ve
skor **tek başına karar gerekçesi olamaz**.

Embeddings sağlayıcısı yoksa panel atlanır ve sebebi `00-BRIEF.md`'ye yazılır.
Ajans çalışmaya devam eder.

## Vault

```
<vault>/
├── 00-Projeler/<proje-slug>/
│   ├── 00-BRIEF.md          ← tek giriş kapısı
│   ├── 10-Pazar/            ← pazar, rakipler/, müşteri sesi, ülke, trend, reklam
│   ├── 20-Urun/             ← isim, fiyat, konumlandırma, MVP, ekranlar, görsel dil
│   ├── 30-Teknik/           ← stack, altyapı, repo, entegrasyon, güvenlik, devops
│   ├── 40-Pazarlama/        ← kanal, SEO, içerik, reklam, sosyal, lansman, satış
│   ├── 50-Kararlar/         ← premortem, çelişkiler
│   └── 99-Kaynaklar/        ← kaynak denetimi
└── 90-Kutuphane/            ← projeler arası bilgi
```

`90-Kutuphane` ajansın ikinci projede birincisinden hızlı olmasını sağlar:
ülke profilleri, stack maliyetleri, tekrar eden rakipler buraya terfi eder.
Bir ajan araştırmaya başlamadan önce **önce kütüphaneye bakar**. 90 günden
eski not kullanılabilir ama `guven` bir kademe düşer.

Her notun sonundaki `## Notlarım` bölümü sizindir. Ajanlar yeniden koşarken
onu **birebir korur**.

## Kurulum

```bash
# Obsidian (yoksa)
brew install --cask obsidian

# eklenti — repo public ise
/plugin marketplace add osenturk26/ajans-os
/plugin install ajans

# ilk koşuda vault yolu sorulur
/ajans "<fikirin>"
```

`/ajans` yazmak şart değil: skill'in tanımı doğal dilde de tetikleniyor —
"bu fikri araştır", "proje iskeleti çıkar" ya da doğrudan yeni projeyi
anlatmak yeter.

Repo private ise bu yol yalnızca **repoya erişimi olanlar** için çalışır
(git kimliği üzerinden); yabancı biri için public olması gerekir.

Geliştirirken yerel klasörden kurmak daha pratik:

```bash
claude plugin marketplace add /yol/ajans-os
claude plugin install ajans@ajans-os
```

İki yol da aynı envanteri veriyor (1 skill, 34 ajan, 3 hook). Yerelde
klasör taşınırsa eklenti kırılır; her iki yolda da değişiklik
`claude plugin marketplace update ajans-os` koşulana kadar geçerli olmaz.

İsteğe bağlı: sentetik panel için `OPENAI_API_KEY` ya da
`pip install sentence-transformers`. Yoksa panel atlanır, gerisi çalışır.

Dokuz ajan, kuruluysa mevcut skill'lerin (`ads-competitor`, `ads-math`,
`apple-design`, `geo-optimizer`, `seo-cluster`, `seo-plan`,
`seo-content-brief`, `ads-plan`, `product-management:write-spec`) referans
dosyalarından yöntem alır. **Skill'leri çağırmaz, referanslarını okur** —
çünkü o skill'ler var olan bir ürünü denetlemek için yazıldı; burada henüz
ürün yok. Kurulu değillerse ajan kendi bilgisiyle çalışır ve notu `dusuk`
işaretler.

## Canlı ofis

Ajansın çalışmasını izlemek için ayrı bir repo var:
[`ajans-ofis`](https://github.com/osenturk26/ajans-ofis) — three.js ile
yapılmış 3B bir ofis. Her ajan bir karakter, masası modelinin büyüklüğüne
göre, işi biten molaya gidiyor ya da çıkıyor.

Olay akışını `~/.ajans/son.jsonl` üzerinden okur. Zamanlamanın kaynağı
hook'lardır: `PreToolUse`/`PostToolUse` matcher `Task`. Orkestratörün beyanı
değil, harness'ın gerçekten ne zaman ajan başlattığı.

## Lisans

MIT.
