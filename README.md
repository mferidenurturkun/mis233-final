# Turkun AI Telemetry — Özel Grafana Panel & Data Source Eklentileri

- **İsim Soyisim:** Mübeccel Feride Nur Türkün
- **Öğrenci No:** 2024502063
- **Ders:** MIS 233 - WEB BASED APPLICATION PROGRAMMING - Boğaziçi University (Fall 2026)
- **GitHub Repository:** [https://github.com/mferidenurturkun/mis233-final]
- **Demo Video (YouTube):** [https://youtu.be/5YWpHLuX78k]
- **2. Demo Video (YouTube):** [https://youtu.be/sxS5yccvEbc]
- **3. Demo Video (YouTube):** [https://youtu.be/I1ECxkCJQek]


---

## Talep Edilen Bonuslar (Bonus Point Guide Beyanı)

| Bonus Kategorisi | Puan | Projede Nasıl Karşılandı? |
| :--- | :---: | :--- |
| **Datasource add** | +5 | `turkun-ai-datasource` klasöründe sıfırdan özel Grafana Data Source eklentisi (`mubeccel-turkun-ai-datasource`) geliştirildi ve Grafana'ya bağlandı. |
| **Datasource ops** | +5 | Özel `ConfigEditor` ve `QueryEditor` parametreleri (`Telemetry Stream`, `Anomaly Spike Multiplier`), yerleşik **Mock JSON veri seti** dönüşümü ve **unreachable API hata yakalama (`simulate_api_error`)** eklendi. |
| **Panel ops** | +1–15 | Canlı Grafana zaman serisi verisi işleme, grafik noktaları üzerinde etkileşimli değer/durum gösterimi (hover tooltip), 4 özelleştirilebilir panel ayarı (geliştirici adı, vurgu rengi, anomali hassasiyeti, tahmin görünürlüğü) ve duyarlı boyutlandırma sağlandı. |
| **AI, Using the Data Grafana Provides** | +1–10 | İstemci tarafında (client-side JS/TS) Grafana verisi üzerinden **Kayan Pencere (Sliding-Window) Medyan / MAD tabanlı Modified Z-Score anomali tespiti**, kendini toparlayan durum rozeti (`AI: NORMAL` / `AI: RECENT SPIKE` / `AI: CRITICAL` / `AI: NO DATA`) ve **medyan değişim tabanlı sonraki adım tahmini** geliştirildi. |
| **GitHub** | +1 | Adım adım commit geçmişi içeren herkese açık GitHub deposu oluşturuldu. |
| **Documentation** | +1 | Kurulum, tasarım kararları, bonus beyan tablosu, doğruluk ölçümü, ekran görüntüleri ve gerçek hata günlüğü (`My own log`) eklendi. |
| **Test** | +1 | `turkun-ai-panel/telemetry.test.mjs` dosyasında `node --test` ile çalışan Kayan Pencere Medyan/MAD AI algoritması, boş veri (`NO_DATA`) ve sıçrama sonrası toparlanma testleri yazıldı. |
| **YouTube** | +1 | Çalışma videoları YouTube'da yayınlanarak dokümantasyona eklendi. |

---

## Proje Yapısı

```text
mis233-final/
├── README.md
├── turkun-ai-panel/                 # Özel Görselleştirme Panel Eklentisi
│   ├── docker-compose.yaml
│   ├── package.json
│   ├── tsconfig.json
│   ├── webpack.config.ts
│   ├── telemetry.test.mjs           # Birim Testleri (node --test)
│   ├── docs/
│   │   ├── panel-screenshot.png
│   │   └── datasource-bonus-screenshot.png
│   └── src/
│       ├── plugin.json
│       ├── types.ts
│       ├── module.ts
│       ├── components/
│       │   └── SimplePanel.tsx
│       └── utils/
│           ├── telemetryAnalysis.js
│           └── telemetryAnalysis.d.ts
└── turkun-ai-datasource/            # Bonus Özel Veri Kaynağı Eklentisi
    ├── package.json
    ├── tsconfig.json
    ├── webpack.config.ts
    └── src/
        ├── plugin.json
        ├── types.ts
        ├── datasource.ts
        ├── mock-telemetry.json      # Yerleşik Mock JSON Telemetri Veri Seti
        ├── ConfigEditor.tsx
        ├── QueryEditor.tsx
        └── module.ts
```

---

## Tasarım Kararları

1. **AI Telemetri Paneli (`mubeccel-turkun-ai-panel`):**
   - Grafana'dan gelen sayısal zaman serisi verilerini (`@grafana/data`) okuyarak koyu temalı, etkileşimli bir telemetri grafiği çizer; grafikteki veri noktalarının üzerine fareyle gelindiğinde noktanın sayısal değeri, zaman bilgisi ve anomali durumu tooltip olarak gösterilir, geliştirici adı (`developerName`) ve vurgu rengi panel ayarlarından özelleştirilebilir.
   - Tüm seri için klasik ortalama ve standart sapma yerine **Kayan Pencere (Sliding Window, W=16) + Medyan / MAD (Median Absolute Deviation)** yöntemini kullanarak **Modified Z-Score** hesaplar; ayarlanabilir hassasiyet (1–5) ile aykırı sıçramaları kırmızı renkle işaretler ve son 4 noktanın medyan değişimine dayalı bir sonraki adım tahminini sarı nokta olarak gösterir.
2. **Bonus Veri Kaynağı Eklentisi (`mubeccel-turkun-ai-datasource`):**
   - `DataSourceApi` sınıfını genişleterek düğüm adı ve taban değer girilebilen özel bir `ConfigEditor` ile veri akışı (`AI Inference Latency`, `Cluster CPU Load`, `Periodic Anomaly Burst`, `Mock JSON Telemetry Dataset`, `Mock JSON Telemetry (Table Format)`, `Simulate Unreachable API Error`) ve anomali çarpanı seçilebilen bir `QueryEditor` sunar.
   - Ürettiği zaman serisi verilerini doğrudan `Turkun AI Telemetry Panel` içine besleyerek Grafana üzerinde uçtan uca anomali ve hata senaryolarının test edilmesini sağlar.
3. **Docker ile Yerel Çalıştırma:**
   - `docker-compose.yaml` dosyasında `GF_AUTH_ANONYMOUS_ENABLED=true` ve `GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS` ayarları kullanılarak derlenen iki `dist/` klasörü doğrudan Grafana konteynerine bağlandı.

---

## Kurulum ve Çalıştırma

1. **Panel Eklentisini Derleme ve Test Etme:**
   ```bash
   cd turkun-ai-panel
   npm install
   npm run build
   node --test telemetry.test.mjs
   ```

2. **Bonus Data Source Eklentisini Derleme:**
   ```bash
   cd ../turkun-ai-datasource
   npm install
   npm run build
   ```

3. **Grafana'yı Her İki Eklentiyle Başlatma:**
   ```bash
   cd ../turkun-ai-panel
   docker compose up -d
   ```
   Tarayıcıda `http://localhost:3000` adresini açıp *Connections -> Data sources* altından **Turkun AI Telemetry Datasource** kaynağını ekledikten sonra yeni bir dashboard üzerinde **Turkun AI Telemetry Panel** seçilebilir.

---

## Ekran Görüntüleri

### 1. Özel Panel Eklentisi (`Turkun AI Telemetry Panel`)
![Turkun AI Telemetry Panel](turkun-ai-panel/docs/panel-screenshot.png)

### 2. Bonus Entegrasyonu: Özel Veri Kaynağından Özel Panele Canlı Veri Akışı
![Turkun AI Telemetry Datasource Bonus](turkun-ai-panel/docs/datasource-bonus-screenshot.png)

---

## Hoca Geri Bildirimleri Sonrası Yapılan İyileştirmeler & Doğruluk Ölçümü

1. **Veri Kaynağı Genişletmeleri (`turkun-ai-datasource`):**
   - Gerçek kayıtlar içeren `turkun-ai-datasource/src/mock-telemetry.json` dosyası eklendi ve `QueryEditor` üzerinden hem zaman serisi (**`Mock JSON Telemetry Dataset`**) hem de tablo formatında (**`Mock JSON Telemetry (Table Format)`**) sorgulanabilir hale getirildi.
   - **`Simulate Unreachable API Error (503)`** seçeneği ile gerçek hata fırlatma (`throw new Error(...)`) ve geçersiz çarpan aralığı (`400`) doğrulaması eklendi.

2. **Kayan Pencere Medyan / MAD Anomali Tespiti (`src/utils/telemetryAnalysis.js`):**
   - Eski klasik Z-score (ortalama/standart sapma) yerine **Kayan Pencere (Sliding Window, W=16) + Medyan / MAD (Median Absolute Deviation)** tabanlı **Modified Z-Score** yöntemine geçildi ($M_i = \vert{}x_i - \tilde{x}_W\vert{} / \max(1.4826 \cdot \text{MAD}, 1.5)$).
   - Panel durum rozeti geçmişteki eski bir sıçramada `CRITICAL` takılı kalmak yerine yalnızca güncel/son 5 noktayı değerlendirerek normale (`AI: NORMAL`) döner.

3. **Etkileşimli Nokta Değer Gösterimi ve Özelleştirilebilir Geliştirici Adı (`SimplePanel.tsx` & `module.ts`):**
   - Grafikteki her veri noktasının ve tahmin noktasının üzerine fareyle gelindiğinde nokta indeksini, saatini, sayısal değerini ve durumunu (`NORMAL` / `ANOMALY` / `AI FORECAST`) gösteren hover tooltip eklendi.
   - Panel seçeneklerindeki geliştirici adı alanı (`developerName`) düzeltilerek panel başlığının canlı olarak özelleştirilebilmesi sağlandı.

4. **Ortak Analiz Modülü, Birim Testleri ve Küçük Panel Uyumluluğu (`telemetry.test.mjs`):**
   - Analiz fonksiyonları yalnızca `turkun-ai-panel/src/utils/telemetryAnalysis.js` modülünde toplandı; hem `SimplePanel.tsx` hem de `node --test telemetry.test.mjs` aynı modülü içe aktarır.
   - Sorgudan veri dönmediğinde **`Veri yok / No telemetry data returned`** uyarısı gösterilir; dar ve küçük panel boyutlarında (`isCompact` / `isTiny`) taşma engellendi.




### Bilinen Sıçrama Noktaları Üzerinde Doğruluk Ölçümü (TP / FP / FN)

| Veri Seti | Pencere (W) | Bilinen Sıçrama İndeksleri | Doğru Alarm (TP) | Yanlış Alarm (FP) | Kaçırılan (FN) | Precision / Recall |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`mock-telemetry.json` (11 nokta)** | 5 | `[5, 9]` | 2 | 0 | 0 | %100 / %100 |
| **Synthetic AI Latency (61 nokta)** | 16 | `[20, 42, 55]` | 3 | 0 | 0 | %100 / %100 |

**Gerçek Terminal Doğrulama Çıktısı (`node --test telemetry.test.mjs`):**
```text
✔ 1. Empty query input returns NO_DATA instead of fabricating fake series (1.4288ms)
✔ 2. Sliding-window Median/MAD detects known spikes in mock-telemetry.json with 0 false positives (2.1517ms)
✔ 3. Benchmark on 61-point synthetic stream: measures TP/FP/FN and keeps status NORMAL after recovery (2.3957ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 155.0202
```



---

## My own log


FİNAL ÖDEVİ


<1 Aralık Salı 2026 Notlarım>


PS C:\Users\mubec> wsl --install
İstenen işlem için yükseltme gerekiyor.
Downloading: Windows Subsystem for Linux 3.0.5
[=======                   13,1%               [=======                   13,1%               [=======                   13,1%               [=======                   13,1%               [=======                   13,1%               [=======                   13,1%               [=======                   13,1%               [=======                   13,1%               [=======                   13,1%               [=======                   13,1%               [=======                   13,2%               [=======                   13,2%               [=======                   13,2%    [========               [=========                 16,5%    Sunucuyla bağlantı sıfırlandı,2%                           ]


Linux yüklemeye çalışırken bağlantı sıfırlandı hatası yedim şimdi de. Saat akşam 6 civarı

PS C:\Users\mubec> wsl --status
Linux için Windows Alt Sistemi yüklü değil. 'wsl.exe --install' çalıştırarak yükleme işlemi abilirsiniz.
Daha fazla bilgi için lütfen şu adresi ziyaret https://aka.ms/wslinstall

PS C:\Users\mubec> wsl --install -d Ubuntu --web-download
İstenen işlem için yükseltme gerekiyor.
Downloading: Windows Subsystem for Linux 3.0.5
[                           0,6%                           ] 

Powershell'e  wsl --install -d Ubuntu --web-download yazarak indirmeye çalışıyorum ama çok uzun sürüyor :(


Galiba Powershell'i Run As Administrartor olarak çalıştırmadığım için başıma bu geldi. Şimdi yeniden deneyeceğim.

Ancak hala olmuyor maalesef. Yaklaşık 1.5 saat oldu :/  Şimdi internetten Docker Desktop Installer.exe ile indirmeyi deneyeceğim. O da baya uzun sürüyor ama neyse hadi.

Docker Desktop bunu indirmeyi  hızlandıran bir şey değilmiş. Gemini beni kandırdı. Şimdi şunu beklemek zorundayım.

PS C:\Windows\system32> wsl --update --web-download
Downloading: Windows Subsystem for Linux 3.0.5
[==========                17,5%                           ]

Sanırım bir şeyi yanlış yapıyorum ama emin değilim, 2 saat oldu. Ayrıca nedenini anlamadım ama  ilerlemeyi sadece hepsini seçip Ctrl+c yapınca görebiliyorum? 

Bunun sebebi Windows'un QuickEdit Mode'da olmasıymış. Windows ekranda metin seçmeye çalıştığımı zannedip ekrana yazı basmayıyani güncellemeyi donduruyormuş. Yani Ctrl+c yaparak kendi kendimi sabote ediyormuşum. Enter'a basarak bundan kurtulup güncel sayıyı anlık olarak görebiliyorum. 

Kenarda bırakmıştım ve 1 saat daha geçti ama en fazla yüzde 36'ya geldi. Onu mecbur artık durdurdum ve wsl --install --inbox --no-distribution çalıştırdım eğer bu da hızlıca olmazsa zaten bilgisayarımda Node.js v24.21.0 kurulu olduğu için Grafana eklentisni kuracağım. Şunları sırayla yazarak:

mkdir C:\Users\mubec\mis233-final
cd C:\Users\mubec\mis233-final
npx @grafana/create-plugin@latest


Ama maalesef şöyle bir hata aldım:



Windows PowerShell 5.1
Copyright (C) Microsoft Corporation. All rights reserved.

PS C:\Windows\system32> mkdir C:\Users\mubec\mis233-final


    Directory: C:\Users\mubec


Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d-----         1.12.2026     20:58                mis233-final


PS C:\Windows\system32> cd C:\Users\mubec\mis233-final
PS C:\Users\mubec\mis233-final> npx @grafana/create-plugin@latest
Need to install the following packages:
@grafana/create-plugin@10.0.0
Ok to proceed? (y) y

 create-plugin@10.0.0  Unsupported operating system detected

Create plugin does not support Windows. Please use WSL.

Learn more about this error:
  https://grafana.com/developers/plugin-tools/troubleshooting


Çıldıracağım benden WSL istiyor ama indiremiyorum çok uzun sürüyorrr :((((((


Artık tüm eklenti kodlarını ve dist/ build dosyasını doğrudan Windows'taki mevcut Node.js v24.21.0 ile üretmeye karar verdim. Umarım sonradan yine WSL'e muhtaç kalmam. Docker Desktop bana WSL not installed hatası vermişti  ama sorun olmaz herhallldeeee?

C:\Users\mubec\mis233-final klasöründeyim zaten. Şimdi de powershellde alt klasörleri oluşturacağım şu komutlarla:

mkdir turkun-ai-panel\src\components
cd turkun-ai-panel


Sonradan dosyaları tek seferde hatasız yazmak uzun bir kod bloğu yapıştırdım ve ardından  npm install yaptım ama o da nedense çok uzun sürüyor??? Galiba bilgisayarımda bir sorun var. 

Hayır sorun KYK internetindeymiş. Kendi internetime bağlandım şimdi. Doğrusu sinirlerim bozuldu.

22 vulnerabilities verdi bana??? Ama neyseki sorun yokmuş. Tamamen standart npm bilgilendirmeleriymiş. 



Eklenti kaynak kodlarını oluşturmak (src/) için yine uzunnn bir kod bloğu yapıştırdım terminale.

Ardından şunları çalıştırdım:

npm run typecheck
npm run build

Ama run build'den sonra upuzun bir hata mesajı geldi. İlk kısmı şöyle:

[webpack-cli] Failed to load 'C:\Users\mubec\mis233-final\turkun-ai-panel\webpack.config.ts' config
[webpack-cli] SyntaxError: Error parsing C:\Users\mubec\mis233-final\turkun-ai-panel\package.json: Unexpected token '﻿', "﻿{
  "name"... is not valid JSON
    at parse (<anonymous>)


Sebebi de şuymuş:

PowerShell Set-Content -Encoding UTF8 komutu dosyanın en başına görünmez bir UTF-8 BOM karakteri (\uFEFF) eklediği için ts-node ve webpack package.json dosyasını okurken Unexpected token '' , " {" hatası veriyor.

Dosyalardaki bütün BOM'ları temizlemem gerekliymiş.

Ama yine uzunnn bir hata verdi :/ Başı şöyle:

[webpack-cli] Failed to load 'C:\Users\mubec\mis233-final\turkun-ai-panel\webpack.config.ts' config
[webpack-cli] ReferenceError: __dirname is not defined in ES module scope
    at file:///C:/Users/mubec/mis233-final/turkun-ai-panel/webpack.config.ts:9:24

Sebebi ise:

webpack.config.ts dosyası ES Module (import) olarak yüklendiği için Node.js içinde __dirname tanımsız kaldı (ReferenceError: __dirname is not defined in ES module scope)


__dirname yerine Node.js'in yerleşik process.cwd() fonksiyonunu kullanarak webpack.config.ts dosyasını BOM olmadan güncelleyip npm run build çalıştırmak için uzun bir kod bloğu koyduk yine. 


Bundan sonra yanlışlıkla önce npm run build yazdım sonra panikle npm run type check yazdım ama ayrı olduğu için hata yedim.

npm error Missing script: "type"
npm error
npm error To see a list of scripts, run:
npm error   npm run
npm error A complete log of this run can be found in: C:\Users\mubec\AppData\Local\npm-cache\_logs\2026-12-01T18_33_26_038Z-debug-0.log


Neyse doğru yazıp düzelttim. 

Off wsl kurmak zorundaymışım bir docker-compose.yaml dosyası için şartmış :( Galiba sonra okulun interneti ile indirmeyi deneyeceğim. Bugünlük benden bu kadar. 





<3 Aralık Perşembe 2026 Notlarım>


Saat 12.40 ve bgün WSL'i bir daha indirmeye çalışıyorum. Powershell'i yönetici olarak açtım ve wsl --install --inbox --no-distribution komutunu girdim. Ama maalesef ayağımı incittiğimden ötürü okula gidemedim ve yine yurtta deniyorum bunu. Ama bu sefer bilgisayara kendi internetimi bağladım. İnanmıyorum saat 12.42 ve WSL indi bile :D Allah'ım şükürler olsunnn. Deemek ki sorun internetteymiş :( Ama --inbox komutuna geçersiz dedi?

PS C:\Windows\system32> wsl --install --inbox --no-distribution
Downloading: Windows Subsystem for Linux 3.0.5
Installing: Windows Subsystem for Linux 3.0.5
Windows Subsystem for Linux 3.0.5 has been installed.
İşlem başarıyla tamamlandı.
Geçersiz komut satırı bağımsız değişkeni: --inbox
Desteklenen bağımsız değişkenlerin listesini almak için lütfen 'wsl.exe --help' komutunu kullanın.
Hata kodu: Wsl/E_INVALIDARG
Bu beklenmeyen bir hataysa, https://github.com/microsoft/WSL/issues adresinde mevcut sorunları aramayı veya yeni bir sorun kaydetmeyi göz önünde bulundurun.


Hmm anlaşılan --inbox parametresini yeni sürüm desteklemiyormuş ama sorun değil neyseki.


Şimdi Grafana'yı başlatma vaktiii :D

Ayrıca not defteri uygulamamda Overtype modu açık kalmış bu yüzden gerideki bir cümleyi değiştirmek istediğimde öndeki karakterleri yiyordu maalesef. Klaavyedn Insert tuşuna bastım ve düzeldi :)


Powershell'de klasörüme girmek için cd C:\Users\mubec\mis233-final\turkun-ai-panel yazdım ama cd ne demekti bilmiyordum. Meğer Change Directory yani dizin değiştir demekmiş. 


Grafana'yı çalıştırmak için ihtiyaç duyduğum uzun kodu bir türlü doğru yapıştıramadım :/ Hata verdi:

At line:1 char:84
+ ... e]::WriteAllText("$PWD\docker-compose.yaml", $composeCode, $utf8NoBom
+
~
Missing ')' in method call.
    + CategoryInfo          : ParserError: (:) [], ParentContainsErrorReco
   rdException
    + FullyQualifiedErrorId : MissingEndParenthesisInMethodCallAt line:1 char:84
+ ... e]::WriteAllText("$PWD\docker-compose.yaml", $composeCode, $utf8NoBom
+
~
Missing ')' in method call.
    + CategoryInfo          : ParserError: (:) [], ParentContainsErrorReco
   rdException
    + FullyQualifiedErrorId : MissingEndParenthesisInMethodCall


Neymiş parantezim eksik kalmış :P


Onun yerine docker-compose.yaml dosyası açacağım.

notepad docker-compose.yaml komuntunu yazdığım gibi şakk diye not defterinde açıldı ve içine güya şunları yapıştıracaktım ama o zaten hazır bir şekilde geldi???? Biraz tuhaf doğrusu. 


services:
  grafana:
    image: grafana/grafana:latest
    container_name: mis233-grafana
    ports:
      - "3000:3000"
    volumes:
      - ./dist:/var/lib/grafana/plugins/mubeccel-turkun-ai-panel
    environment:
      - GF_AUTH_ANONYMOUS_ENABLED=true
      - GF_AUTH_ANONYMOUS_ORG_ROLE=Admin
      - GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=mubeccel-turkun-ai-panel


Demek ki benim parantez hatama rağmen dosyanın içini oluşturmuş :D


Tamamdır şimdi de npm run server diyorum ve dolmaya başladı bile. Bu arada bu noktada artık kendi internetime gerek kalmadığı için KYK internetine geçiş yaptım.

grafana/grafana:latest imajını indiriyorum şu an. 


http://localhost:3000 ile chrome'da Grafana açtımmm. Şimdi de dashboard ekleyeceğim. Data Source'ımı --Grafana-- seçecektim zaten otomatik seçili geldi. Suggestions kısmına Turkun yazdım ve Turkun AI Telemetry Panel
AI-assisted telemetry panel with anomaly detection and trend forecasting olarak benimki çıktı bileee :D

Ama bir dk ya seçince hata verdi???

Error loading: mubeccel-turkun-ai-panel
Check the server startup logs for more information.
If this plugin was loaded from Git, then make sure it was compiled.

Şimdi Powershell'de docker logs mis233-grafana --tail 30 komutu ile son 30 satıra bakacağım. Sebebinin orada yazması gerek. Ayrıca dir C:\Users\mubec\mis233-final\turkun-ai-panel\dist komutu ile de dist klasörünün içinde gerçekten dosyalar var mıdiye kontrol edeceğim. 

Sonuca göre sorun sunucu/Docker katmanında değil, tarayıcının module.js dosyasını çalıştırma anında. Modern Grafana sürümleri frontend eklentilerini tarayıcıda SystemJS yükleyicisiyle çalıştırır; bense webpack.config.ts içinde eski libraryTarget: 'amd' formatını kullandığım için beklenen modül yapısını karşılayamadım. :P Bunun için Gemini'yı suçluyorum neden bana eski yapıyı kullandırdıysa? 


Şimdi de webpack.config.ts içinde amd yerine system yazıp tekrar build alacağım ve Grafana'yı restart edeceğim, tarayıcıdan da yenileyeceğim.

Ayol yine işe yaramadı?

Şimdi de bizzat tarayıcıdan inceleyerek console kısmından error yazan kısma bakarak ve yine Powershell'den module.js dosyasını gerçekten görüp görmediğini doğrulayacağım. 

Console'da şöyle hata buldum: Caused by: TypeError: Cannot read properties of undefined (reading 'ReactCurrentOwner')


Sebebi şuymuş:

webpack.config.ts dosyasında SWC derleyicisini runtime: 'automatic' ayarında bıraktığımız için Webpack, eklentinin içine node_modules altındaki React 19 react/jsx-runtime kodunu gömdü. Grafana'nın kendi arayüzü ise React 18 çalıştırdığı için iki React sürümünün iç nesneleri (ReactCurrentOwner) çakıştı.

Çözümü ise şu: 

runtime: 'classic' yaptığımızda JSX etiketleri doğrudan Grafana'nın kendi React 18 React.createElement fonksiyonunu kullanır ve hiçbir sürüm çakışması kalmaz. 

Şimdi hemen bunu halledeceğim Powershell ile.

Tamamdır runtime: 'classic' yaptım ama tarayıcıyı yenileme yapmama rağmen işe yaramadı yine :/

Amaaannn başlarım böyle işe. webpack.config.ts dosyasını tamamen g0üncelleyeceğim.

Güncelledim ama hala işe yaramıyor??? En son tarayıcıda gizli sekme açarak Grafana'ya girdim. İlginç bir şekilde orada artık gözüküyor ödevim??? Ama ne hikmetse normal tarayıcı da gözükmüyor :/ Demek ki hala eski dosyaya bağlanıyor :((((


Şimdi normal tarayıcı da önbelleği boşalt ve tam yeniden yükle diyeceğim. Halbuki önceden de Ctrl + Shift + R yapmıştım? Umarım bu işe yarar.


Oha işe yaradıııı :DDDD Vuhuuuu :)))) Şimdi de küçük yavrumu kaydediyorum ve ekran görüntüsü alıyorum. Ardından C:\Users\mubec\mis233-final\turkun-ai-panel içerisine docs klasörü kaydedip içine koyacağım. 


Şimdiiii şimdi şimdi şimdiii +5 bonus puanlık Datasource eklentisine geçiyorum. Önceki asıl kısım için turkun-ai-panel klasörünü kullanmıştım. Şimdi de turkun-ai-datasource klasörü ile devam ediyorum.

Toplam 6 adet dosya oluşturdum src içine ve gerekli metiinleri de yazdım. En son npm run build dedim ve compiled successfully sonucunu aldımmm.

Şimdi de docker-compose.yaml dosyasını güncelleyeceğim ki datasource'ımı da görsün.



Ayy tarayıcıya girdim data source'ımı görmek için ama şu an önceki yaptığım data source'ı göremiyorum??? Sanırım az önce akşam yemeğine gitmek için bilgisayarı kapattığımda kayboldu. Onu bir daha ekleyeceğim ama üzüldüm doğrusu :(

Tamamdır şimdi Data Source'a da kendi yaptığımı ekledim. Hatta şöyle onay verdi.

Connected to turkun-ai-node-01 — Developed by Mubeccel Feride Nur Turkun

Şimdi bunu kendi panelime bağlayacağım. 

Yeni bir panel açarken bu sefer --Grafana-- ya değil kendi yaptığıma bağlıyorum. 

Çalıştııı :D Şimdi de ekran görüntüsü alıyorumm. Onu da docs'a koyduktan sonra READ ME'yi tamamlayacağım. 


Tam şu an fark ettim ki aslında bazı bonusları yapmadım. En basitinden Git repository bile oluşturmadım :(( Aklım neredeydi? Şimdi onlarla uğraşmam gerek :///

Hatta node modullerı ve dist klasörlerini bile silmiştim işim bitti diye. :(

Onları yeniden geri yükledim ama gözükmüyorlar? 

Plugin mubeccel-turkun-ai-panel not found

diyor.

ai-panel ve ai-datasource panellerimi yeniden kontrol ettim. İkisi de compiled edildi aslında?

Yeni dist klasörlerini görmesi için docker compose up -d --force-recreate ile çalıştırdım bu sefer.

Ama tarayıcı da yine panelim ve üstüne verilerim kayboldu????? Anlaşılan her seferinde Grafana'ya bunları geri koymam gerekiyor :/

Hallettim ve şimdi de demo videosuna geçiyorum. 

Ardından da GitHub>'a ekleyeceğim ve son detayları halledeceğim.



<4 Aralık Cuma 2026 Notlarım>


Hocama dün feedback vermesi için ödevi gönderdim ama bazı şeyleri düzeltmemi istedi.

1. README'ye Mock JSON ve hata dosyası olduğunu yazmışım ama gerçekte yok.

2. Anomali tespiti hep aynı şeyi gösteriyor. Farklı yöntemler deneyip sonucu yazmam gerek.

3. Test dosyası paneldeki fonksiyonu değil, farklı bir kopyasını test ediyor. 

4. Sorgunun veri olmadığında veri yok mesajı göstermesi lazım ve küçük panel boyutlarında içerik taşıyor.



Tamamdır bu sefer mock-telemetry.json ve telemetryAnalysis.js dosyalarını da ekledim. Bazı dosyaları güncellerken şöyle problemlerle karşılaştım:


tsconfig.json turkun-ai-datasource

Option 'module Resolution-node10' is deprecated a... ts [Ln 6, Col 25]

Visit https://aka.ms/ts6 for migration information.



Option 'baseUrl' is deprecated and will stop function... ts [Ln 13, Col 5] 

Visit https://aka.ms/ts6 for migration information.



SimplePanel.tsx turkun-ai-panel\src\components

Property 'developerName' does not exist on type... ts(2339) [Ln 9, Col 33]


tsconfig.json turkun-ai-panel

Option 'module Resolution=node10' is deprecated a... ts [Ln 6, Col 25] ^

Visit https://aka.ms/ts6 for migration information.


Option 'baseUrl' is deprecated and will stop function... ts [Ln 13, Col 5]^

Visit https://aka.ms/ts6 for migration information.


Ama neyseki bunlardan 4'ü VS Code'un güncel TypeScript motorunun eski tsconfig.json ayarlarını (moduleResolution ve baseUrl) artık "eski sürüm" diye işaretlemesinden kaynaklanıyor. Ama ama kod uyarısı olarak da turkun-ai-panel/src/types.ts içinde developerName alanının tanımlı olmaması sorunu çıkmış.

Bunları hallettim ve kodlarımı jilet gibi yaptıktan sonra aşağıda terminalde yaptığım kontroller var:


PS C:\Users\mubec\mis233-final> cd C:\Users\mubec\mis233-final\turkun-ai-panel


PS C:\Users\mubec\mis233-final\turkun-ai-panel> node --test telemetry.test.mjs

(node:16280) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///C:/Users/mubec/mis233-final/turkun-ai-panel/src/utils/telemetryAnalysis.js is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\C:\Users\mubec\mis233-final\turkun-ai-panel\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
✔ 1. Empty query input returns NO_DATA instead of fabricating fake series (1.4288ms)
✔ 2. Sliding-window Median/MAD detects known spikes in mock-telemetry.json with 0 false positives (2.1517ms)
✔ 3. Benchmark on 61-point synthetic stream: measures TP/FP/FN and keeps status NORMAL after recovery (2.3957ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 155.0202


PS C:\Users\mubec\mis233-final\turkun-ai-panel> node --input-type=module -e "import { evaluateDetectionAccuracy } from './src/utils/telemetryAnalysis.js'; import fs from 'node:fs'; const mock = JSON.parse(fs.readFileSync('../turkun-ai-datasource/src/mock-telemetry.json', 'utf8')); const m1 = evaluateDetectionAccuracy(mock.map(r => r.latencyMs), [5, 9], 3, 5); const s2 = Array.from({length: 61}, (_, i) => Number((65 + Math.sin(i*0.35)*6 + Math.cos(i*1.7)*1.5 + ([20,42,55].includes(i) ? 42 : 0)).toFixed(2))); const m2 = evaluateDetectionAccuracy(s2, [20, 42, 55], 3, 16); console.log('Mock JSON (11 nokta):', m1); console.log('Synthetic (61 nokta):', m2);"

(node:13376) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///C:/Users/mubec/mis233-final/turkun-ai-panel/src/utils/telemetryAnalysis.js is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to \\?\C:\Users\mubec\mis233-final\turkun-ai-panel\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
Mock JSON (11 nokta): {
  truePositives: 2,
  falsePositives: 0,
  falseNegatives: 0,
  precision: 100,
  recall: 100,
  detectedIndices: [ 5, 9 ]
}
Synthetic (61 nokta): {
  truePositives: 3,
  falsePositives: 0,
  falseNegatives: 0,
  precision: 100,
  recall: 100,
  detectedIndices: [ 20, 42, 55 ]
}

Bunlarla README'ye bir "Bilinen Sıçrama Noktaları Üzerinde Doğruluk Ölçümü (TP / FP / FN)" tablosu hazırladım. 


Şimdi de bizzat Grafana üzerinden kontrol edeceğim. Yine yeniden dashboarda ve datasource'a ekleme yapmam gerek tabii :/


AI artık Critical'da takılı değil veriye göre Normal, No Data veya Recent Spike gösteriyor.


Mock JSON, Tablo Biçimi ve Gerçek Hata (Madde 1):


Mock JSON Telemetry Dataset (Time Series) seçersem mock-telemetry.json dosyasındaki 11 nokta çiziliyor.


Mock JSON Telemetry (Table Format) dediğimizde ve table format seçtiğimizde Time, Node, Latency_ms, Expected_Label sütunları gözüküyor.


Simulate Unreachable API Error (503) seçtiğimde sol üstte hata veriyor. 

[Turkun Datasource 503] Telemetry endpoint for "turkun-ai-node-01" is unreachable.


Eğer panelde veri yoksa veri yok yazısı çıkıyor.

Veri yok / No telemetry data returned
Sorgu boş sonuç döndürdü. Veri kaynağı seçin veya zaman aralığını kontrol edin.


Panel artık sağdan soldan sıkışsa bile yazılar taşma yapmıyor.


Bunları kontrol ettikten sonra yeni bir video çektim ve README'ye linkini ekledim.

Şimdi de bir daha Github'a kaydedeceğim.



<5 Aralık Cumartesi Notlarım>

Hocadan bir feedback daha aldım. İşte düzeltmem gerekenler:

• Grafikte noktaların üzerine gelince değer gösterme kaldırılmış.


• İsim ayarı çalışmıyor, panel hep varsayılan adı gösteriyor.


• README hâlâ eski z-score yöntemini anlatıyor.


• Analiz modülünün kullanılmayan bir kopyası kalmış.


Bunları hallettimm ve şimdi de yenilikleri bir Youtube videosu şeklinde göstereceğim ve ardından 3. video linkini README'ye ekleyeceğim. 

Tamamdır şimdi GitHub'a da yükleyip hocaya gönderiyorum. 











