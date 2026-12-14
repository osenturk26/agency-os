---
name: ajans
description: >
  Tek cümlelik bir proje fikrini 35 ajanlık bir araştırma ajansına dağıtır ve
  çıktıyı Obsidian vault'una bağlantılı notlar olarak yazar. Pazar, rakip,
  müşteri, isim, fiyat, stack, altyapı, güvenlik, SEO, reklam, lansman —
  A'dan Z'ye. Kullanıcı "/ajans <fikir>", "ajans kur", "bu fikri araştır",
  "proje iskeleti çıkar" dediğinde ya da yeni bir projeye nereden
  başlayacağını sorduğunda kullan.
---

# Ajans

Boş sayfa felcini bitirmek için var. Kullanıcı tek cümlelik bir fikir verir;
sen onu bir araştırma ajansına dağıtır, sonucu Obsidian'da birbirine bağlı
notlar olarak teslim edersin.

Sen **orkestratörsün**. Araştırmayı sen yapmazsın — ajanlara dağıtır, dönen
notları denetler, karar kapısını kullanıcıya sunarsın.

## Her şeyden önce: durum

```bash
cat ~/.ajans/config.json 2>/dev/null
cat ~/.ajans/durum.json 2>/dev/null
```

**`config.json` yoksa ilk kurulum**: kullanıcıya vault yolunu sor
(varsayılan öneri `~/Obsidian/ADS-AI`), `scripts/kur-vault.sh` ile iskeleti
aç ve `config.json`'u yaz. Bunu sessizce varsayma — vault kullanıcının kendi
dosya sistemidir.

`durum.json` aktif projeyi, bulunulan turu ve kapı kararını tutar. Taze bir
oturum hiçbir şey hatırlamaz; her alt komut önce bu dosyayı okur. Kullanıcı
komutta proje adı verdiyse **o kazanır**.

## Komutlar

| Komut | İş |
|---|---|
| `/ajans "<fikir>"` | Tur 1 · Keşif |
| `/ajans derinlestir` | Tur 2 · Blueprint |
| `/ajans lansman` | Tur 3 · Lansman |
| `/ajans "<fikir>" --full` | Üç tur arka arkaya |
| `/ajans durum` | Aktif proje, tur, yazılmış notlar |
| `/ajans yenile <ajan>` | Tek ajanı yeniden koştur |
| `/ajans grafik` | `graphify` koştur |
| `/ajans ofis` | Canlı ofisi aç |

---

## Tur 1 · Keşif — `/ajans "<fikir>"`

**Bütçe: 10-15 dakika, panel hariç.** Bu bütçe ajan başına 4-6 arama demektir
ve ajan dosyalarında yazılıdır. Bütçeyi aşma pahasına derinlik arama; derinlik
Tur 2'nin işi.

### 1. Brief

Fikirden çıkarım yap ve **varsayımlarını yaz**. Sonra **en fazla 3 soru** sor:

1. Bütçe aralığı (ilk 6 ay)
2. Hedef pazar — Türkiye, global, belirli bir ülke
3. Geliştirmeyi kim yapacak — kullanıcı tek başına mı, ekip mi

Daha fazla soru sorma. Bilmediğini varsayımla doldur ve varsayımı `00-BRIEF.md`
içinde görünür kıl — kullanıcı yanlışı görünce düzeltir, soru listesini
okumaz.

Proje slug'ını fikirden türet (`fatura-saas` gibi), kullanıcıya göster,
itiraz gelmezse onunla devam et.

### 2. Vault'u hazırla

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/kur-vault.sh" <vault> <proje-slug>
```

### 3. Canlı ofisi aç

Ajansı **izlemek** bu işin yarısı; kullanıcı 35 ajanın çalıştığını görmek
için burada. Dağıtımdan önce aç:

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/ofis-ac.sh"
```

Script sunucuyu kaldırır ve adresi stdout'a basar (`http://localhost:4717`).
**Açmak sana kalıyor:**

- Masaüstü uygulamasında: adresi **önizleme panelinde** aç.
- CLI'da: `ofis-ac.sh --ac` ile sistem tarayıcısında açtır, olmazsa adresi
  kullanıcıya söyle.

Ofis kurulu değilse script sıfırla çıkar ve kurulum komutunu yazar —
**turu durdurma**, ofissiz devam et. Sunucu zaten ayaktaysa yenisini
başlatmaz, her turun başında koşabilirsin.

Ofis geç açılsa da bir şey kaçmaz: sunucu o ana kadarki olayları bağlanan
istemciye tekrar oynatıyor.

### 4. `dalga_plani` olayını yaz — dağıtımdan **önce**

Bu adım atlanırsa ofis paneli ajanların departmanını ve görevini bilemez.

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/olay-yaz.js" dalga_plani \
  --proje <slug> --tur 1 --dalga 1 \
  --ajanlar '[{"ajan":"pazar-analisti","departman":"istihbarat","model":"claude-sonnet-5-5","gorev":"TAM/SAM/SOM hesaplanıyor"}, ...]'
```

Zamanlamayı sen yazmazsın — onu hook'lar yazar (`PreToolUse`/`PostToolUse`,
matcher `Task|Agent`). Sen **anlamı** yazarsın: hangi ajan hangi departmanda, ne
yapıyor.

### 5. Dalga 1 — paralel, 7 ajan

**Hepsini tek mesajda, paralel** dağıt (Agent tool, `subagent_type` = ajan adı):

`pazar-analisti` · `rakip-avcisi` · `musteri-sesi` · `pazar-secici` ·
`trend-avcisi` · `marka-mimari` · `is-modeli`

Her ajana brief'i, proje slug'ını, vault yolunu ve proje dizinini ver. Ajanın
ne yazacağı kendi dosyasında yazılı — görevini tekrar anlatma, **bağlamı** ver.

### 6. Dalga 2 — sentez, 2 ajan

Dalga 1 bittikten sonra: `firsat-avcisi` + `musteri-paneli`.

`firsat-avcisi` Dalga 1'in çıktısını okur; önce koşturursan okuyacak bir şey
bulamaz.

### 7. Denetim

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/frontmatter-duzelt.js" <proje-dizini>
node "${CLAUDE_PLUGIN_ROOT}/scripts/kaynak-denetle.js" <proje-dizini>
```

Sonra `celiski-denetcisi` ajanını koştur.

Onarılamayan şema hatası varsa `00-BRIEF.md`'ye yaz — gizleme.

### 8. Karar kapısı

`00-BRIEF.md`'yi yaz ve kullanıcıya **tek soru** sor:

> **Gitmeye değer mi?**

Cevabı `durum.json`'a yaz. `--full` verilmişse kapıyı otomatik "devam" yap ve
bunu `00-BRIEF.md`'ye not düş — otomatik geçildiği görünür olsun.

---

## Tur 2 · Blueprint — `/ajans derinlestir`

15 ajan. **Sadece Tur 1 "devam" ile bittiyse koşar** — `durum.json`'u kontrol
et, kapı kararı yoksa kullanıcıya sor.

Dalgalar:

- **Strateji:** `konumlandirma-stratejisti` · `finans-modelcisi` ·
  `premortem-analisti` · `moat-analisti` · `regulasyon-analisti`
- **Ürün:** `urun-mimari` · `ux-mimari` · `tasarim-yonu`
- **Teknik:** `teknik-mimar` · `altyapi-mimari` · `repo-avcisi` ·
  `entegrasyon-arastirmacisi` · `guvenlik-mimari` · `devops-planci`
- **İstihbarat (derin):** `meta-reklam-arsivi` · `rakip-reklam-casusu`

Bağımlılık sırası: `teknik-mimar` → `altyapi-mimari` → `finans-modelcisi`
(biri ötekinin rakamını kullanıyor). `urun-mimari`, `firsat-avcisi`'nın MVP
satırlarını okur.

Konumlandırma Tur 1'e göre değiştiyse `musteri-paneli`'ni **ikinci kez**
koştur — aynı persona kümesiyle iki sürümü tek geçişte skorlasın.

Sonunda yine denetim + `celiski-denetcisi`.

---

## Tur 3 · Lansman — `/ajans lansman`

8 büyüme ajanı, paralel: `kanal-stratejisti` · `seo-stratejisti` ·
`geo-stratejisti` · `icerik-planci` · `reklam-planci` ·
`sosyal-medya-stratejisti` · `lansman-planci` · `satis-planci`

`icerik-planci` ve `reklam-planci` kendilerinden önce koşan notları okur;
onları dalganın ikinci yarısında dağıt.

---

## `00-BRIEF.md` — tek giriş kapısı

Vault'u açan kişi burayı okur. Şu bölümler olur:

1. **Tek cümlelik fikir** — kullanıcının kendi cümlesi
2. **Varsayımlarım** — sorulmayan her şey burada
3. **Ne bulundu** — tur başına 5-8 madde, her biri `[[not]]` bağlantılı
4. **Fırsat Matrisi'nin ilk üç satırı**
5. **En büyük üç risk** (`[[PREMORTEM]]`'den)
6. **Doğrulanmadı** — `guven: dusuk` kalan her iddia, toplu hâlde
7. **Çelişkiler** (`[[CELISKILER]]`'den)
8. **Karar kapısı** — soru ve verilen cevap, tarihiyle
9. **Sonraki adım**

6. bölüm pazarlık konusu değil. Düşük güvenli iddiayı gizleyen bir brief,
araştırma yapılmış hissi verir ama yapılmamıştır.

---

## Kurallar

**Uydurma.** Bir ajan kaynağa erişemediyse notunda yazar; sen onu brief'te
düzeltmeye çalışma. "Doğrulanmadı" bölümü bunun için var.

**Çelişkiyi düzeltme.** `celiski-denetcisi` çelişkiyi raporlar, karar
kullanıcınındır.

**`## Notlarım`'a dokunma.** Kullanıcının not sonlarına yazdığı bölüm yeniden
koşmalarda birebir korunur.

**Bütçeyi koru.** `--full` varsayılan değildir ve üç turu arka arkaya koşmak
ciddi token harcar; kullanıcı açıkça istemediyse önerme.

**Paralel dağıt.** Aynı dalganın ajanlarını tek mesajda gönder. Sırayla
göndermek turu üç katına çıkarır.

**Ofisi her turun başında aç.** Tur 2 ve Tur 3 de `ofis-ac.sh` ile başlar.
Kullanıcıya "şu adresi aç" demek senin işini ona devretmektir — sen aç.

**İsteğe bağlı skill'ler yoksa dur değil, devam.** Dokuz ajan mevcut
skill'lerin referans dosyalarından yöntem alır. Skill kurulu değilse ajan
kendi bilgisiyle çalışır ve notu `guven: dusuk` ile işaretler. Kurulum
eksikliği ajansı durdurmaz.

---

## `/ajans durum`

`durum.json`'u oku, vault'u tara, şunu göster: aktif proje, bulunulan tur,
yazılmış not sayısı ve listesi, kapı kararı, `guven: dusuk` not sayısı,
eksik kalan ajanlar.

## `/ajans ofis`

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/ofis-ac.sh"
```

Ofisi tek başına açar — tur koşmadan da bakılabilir. Akış yoksa ofis maket
senaryosunu oynatır ve bunu alt satırda yazar; sahte veriyi gerçek diye
göstermez.

Ofisi kapatmak için `~/.ajans/ofis.pid` içindeki süreç durdurulur.

## `/ajans yenile <ajan>`

Tek ajanı yeniden koşturur. Ajana mevcut notu okutup `## Notlarım` bölümünü
koruması gerektiğini hatırlat.

## `/ajans grafik`

```bash
# varsayılan: tek proje + 90-Kutuphane
# --tum-vault ile hepsi
```

`graphify` skill'ini `--obsidian --obsidian-dir <vault>` ile koştur. Çıktı
**vault dışına** yazılır: `~/.ajans/graphify-out/<proje>/`. Vault içine
yazarsan ikinci koşu kendi çıktısını yutar.

Sonra `/graphify query` ile vault'a soru sorulabileceğini söyle.
