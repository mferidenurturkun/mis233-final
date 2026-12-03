# Turkun AI Telemetry — Özel Grafana Panel & Data Source Eklentileri

- **İsim Soyisim:** Mübeccel Feride Nur Türkün
- **Öğrenci No:** 2024502063
- **Ders:** MIS 233.01 — Advanced Web Development, Boğaziçi University (Fall 2026)
- **GitHub Repository:** [https://github.com/mferidenurturkun/mis233-final]
- **Demo Video (YouTube):** [https://youtu.be/5YWpHLuX78k]


---



## Talep Edilen Bonuslar (Bonus Point Guide Beyanı)

| Bonus Kategorisi | Puan | Projede Nasıl Karşılandı? |
| :--- | :---: | :--- |
| **Datasource add** | +5 | `turkun-ai-datasource` klasöründe sıfırdan özel Grafana Data Source eklentisi (`mubeccel-turkun-ai-datasource`) geliştirildi ve Grafana'ya bağlandı. |
| **Datasource ops** | +5 | Özel `ConfigEditor` ve `QueryEditor` parametreleri (`Telemetry Stream`, `Anomaly Spike Multiplier`), yerleşik **Mock JSON veri seti** dönüşümü ve **unreachable API hata yakalama (`simulate_api_error`)** eklendi. |
| **Panel ops** | +1–15 | Canlı Grafana zaman serisi verisi işleme, 4 özelleştirilebilir panel ayarı (geliştirici adı, vurgu rengi, anomali hassasiyeti, tahmin görünürlüğü) ve duyarlı boyutlandırma sağlandı. |
| **AI, Using the Data Grafana Provides** | +1–10 | İstemci tarafında (client-side JS/TS) Grafana verisi üzerinden **Z-score tabanlı anomali tespiti**, durum rozeti (`AI: NORMAL` / `AI: CRITICAL`) ve **sonraki adım doğrusal tahmini** geliştirildi. |
| **GitHub** | +1 | Adım adım commit geçmişi içeren herkese açık GitHub deposu oluşturuldu. |
| **Documentation** | +1 | Kurulum, tasarım kararları, bonus beyan tablosu, ekran görüntüleri ve gerçek hata günlüğü (`My own log`) eklendi. |
| **Test** | +1 | `turkun-ai-panel/telemetry.test.mjs` dosyasında `node --test` ile çalışan Z-score AI algoritması ve veri kaynağı hata yönetimi testleri yazıldı. |
| **YouTube** | +1 | 1–2 dakikalık çalışma videosu YouTube'da yayınlanarak dokümantasyona eklendi. |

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
│       └── components/
│           └── SimplePanel.tsx
└── turkun-ai-datasource/            # Bonus Özel Veri Kaynağı Eklentisi
    ├── package.json
    ├── tsconfig.json
    ├── webpack.config.ts
    └── src/
        ├── plugin.json
        ├── types.ts
        ├── datasource.ts
        ├── ConfigEditor.tsx
        ├── QueryEditor.tsx
        └── module.ts
```

---

## Tasarım Kararları

1. **AI Telemetri Paneli (`mubeccel-turkun-ai-panel`):**
   - Grafana'dan gelen sayısal zaman serisi verilerini (`@grafana/data`) okuyarak koyu temalı bir telemetri grafiği çizer; vurgu rengi ve başlıkta görünen geliştirici imzası (`Developed by Mubeccel Feride Nur Turkun, Fall 2026`) panel ayarlarından özelleştirilebilir.
   - Veriler üzerinden anlık ortalama, standart sapma ve son değeri hesaplar; ayarlanabilir hassasiyet (1–5) ile **Z-score anomali tespiti** yapar ve bir sonraki adım tahminini sarı nokta olarak grafikte gösterir.
2. **Bonus Veri Kaynağı Eklentisi (`mubeccel-turkun-ai-datasource`):**
   - `DataSourceApi` sınıfını genişleterek düğüm adı ve taban değer girilebilen özel bir `ConfigEditor` ile veri akışı (`AI Inference Latency`, `Cluster CPU Load`, `Periodic Anomaly Burst`, `Mock JSON Telemetry Dataset`, `Simulate Unreachable API Error`) ve anomali çarpanı seçilebilen bir `QueryEditor` sunar.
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







