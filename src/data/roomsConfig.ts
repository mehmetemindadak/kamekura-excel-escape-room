export interface Trap {
  /** Normalised input matcher */
  match: (norm: string) => boolean;
  message: string;
}

export interface Room {
  id: number;
  name: string;
  story: string;
  badges: string[];
  steps: string[];
  type: 'numeric' | 'text';
  answer: string;
  tolerance?: number;
  traps: Trap[];
  hints: [string, string];
}

export const CASE_TITLE = 'VAKA DOSYASI: KAMEKURA YENİ YIL KRİZİ';

export const CASE_TEXT = {
  summaryTitle: 'Olay Özeti:',
  summary:
    'E-ticaret platformu Kamekura, yılın en yoğun dönemi olan yeni yıl kampanyaları ve hediye sevkiyatları sürerken kritik bir siber sabotaja uğradı. Yıl sonu finansal kapanışına ve son kargo çıkışına dakikalar kala veritabanına sızan zararlı bir otomasyon betiği, kayıtları tamamen silmek yerine fark edilmesini zorlaştıracak şekilde veriyi zehirledi ve ana sipariş panelini kilitledi.',
  damageTitle: 'Veritabanında Tespit Edilen 4 Temel Hasar:',
  damages: [
    ['Yapay Ciro Şişirmesi:', 'Gerçek yeni yıl siparişlerinin bir kısmı sisteme birden fazla kez kopyalanarak işlem hacmi ve toplam ciro yapay olarak büyütüldü.'],
    ['Katalog Bağlantısının Koparılması:', 'Ürün kodlarının başına ve sonuna görünmez boşluklar eklenerek sipariş tablosu ile ürün kataloğu arasındaki eşleşme bozuldu.'],
    ['Hayalet Sipariş Enjeksiyonu:', 'Kampanya kurallarını ihlal eden (olağan dışı iskontolu, tutarsız statülü veya anormal adetli) sahte siparişler gerçek kayıtların arasına gizlendi.'],
    ['6 Katmanlı Sistem Kilidi:', 'Yönetim ve sevkiyat paneli, yalnızca veritabanının adım adım temizlenip doğrulandığı 6 güvenlik katmanından elde edilecek anahtarlarla açılacak şekilde kilitlendi.'],
  ],
  roleTitle: 'Görevin ve Rolün:',
  role:
    "Kamekura'nın Veri Kurtarma Uzmanı olarak acil müdahale ekibine atandın. Yeni yıl sevkiyatları tamamen durmadan ve yıl sonu kapanışı yanmadan önce 30 dakikan var. İndireceğin ham sipariş dosyasını Excel ile adım adım temizleyip analiz ederek 6 güvenlik odasının kilidini açmalı ve sistemi normale döndürmelisin.",
} as const;

export const ROOMS: Room[] = [
  {
    id: 1,
    name: 'Karantina Kapısı',
    story: 'Zararlı betik siparişleri kopyaladı ve ürün kodlarına görünmez boşluklar ekledi. Kapıyı açmak için önce veriyi karantinadan çıkar.',
    badges: ['Remove Duplicates / Yinelenenleri Kaldır', 'TRIM / KIRP', 'COUNT / BAĞ_DEĞ_SAY'],
    steps: [
      '`Siparis_Veritabani` sekmesinde veri aralığını seç ve **Veri > Yinelenenleri Kaldır (Remove Duplicates)** aracıyla sisteme enjekte edilen mükerrer kopya satırları sil.',
      '`H2` (`Temiz_Urun_Kodu`) hücresine `=TRIM(C2)` *(TR: `=KIRP(C2)`)* formülünü yazıp aşağı çekerek ürün kodlarındaki gizli boşlukları temizle.',
      '`Adet` (`E` sütunu) üzerinde `=COUNT(E2:E361)` *(TR: `=BAĞ_DEĞ_SAY(E2:E361)`)* formülüyle net benzersiz sipariş sayısını bul ve kilit şifresi olarak gir.',
    ],
    type: 'numeric',
    answer: '360',
    traps: [
      {
        match: (n) => n === '400',
        message: 'Mükerrer kayıtlar henüz silinmemiş görünüyor. Önce tüm tabloyu seçip Yinelenenleri Kaldır (Remove Duplicates) adımını uygula.',
      },
    ],
    hints: [
      'Veri > Yinelenenleri Kaldır (Remove Duplicates) aracını kullan ve H sütununda TRIM (KIRP) fonksiyonuyla ürün kodlarındaki gizli boşlukları temizle.',
      "Tüm sütunlar bazında mükerrer kayıtları sildiğinde 400 satır 360'a düşecektir. H2 hücresine =TRIM(C2) yazıp aşağı çek, ardından Adet (E) sütununda =COUNT(E2:E361) formülüyle sonucu bul.",
    ],
  },
  {
    id: 2,
    name: 'Katalog Eşleştirme',
    story: 'Temizlenen kodlarla katalog yeniden bağlanmalı. Fiyatları çekip KDV dahil tutarları hesapla.',
    badges: ['XLOOKUP / ÇAPRAZARA', 'VLOOKUP / DÜŞEYARA', '$ Absolute Reference / Mutlak Başvuru'],
    steps: [
      '`I2` (`Birim_Fiyat`) hücresine, temizlediğin `Temiz_Urun_Kodu` (`H2`) değerini kullanarak `Urun_Katalogu` sekmesinden birim fiyatı `XLOOKUP` veya `VLOOKUP` ile çek ve aşağı doldur.',
      '`J2` (`KDV_Dahil_Tutar`) hücresine `=E2 * I2 * (1 + Sistem_Parametreleri!$B$2)` formülünü yazarak (`$B$2` KDV hücresini `$` ile sabitleyerek) tüm siparişlerin KDV dahil tutarını hesapla.',
      'Başlangıçta ürün kodu boşluklu olarak zehirlenmiş **`KMK-2026-1142`** numaralı siparişin KDV dahil tutarını tam sayı olarak gir.',
    ],
    type: 'numeric',
    answer: '11760',
    tolerance: 1,
    traps: [
      {
        match: (n) => n === '9800',
        message: 'Birim fiyatı doğru eşleştirdin ancak %20 Yılbaşı KDV oranını (Sistem_Parametreleri!$B$2) tutara eklemeyi unuttun.',
      },
    ],
    hints: [
      'I sütununda XLOOKUP (ÇAPRAZARA) veya VLOOKUP (DÜŞEYARA) kullanarak Urun_Katalogu sekmesinden birim fiyatı çek.',
      'I2 hücresine =XLOOKUP(H2; Urun_Katalogu!$A$2:$A$21; Urun_Katalogu!$D$2:$D$21) yaz. J2 hücresinde =E2*I2*(1+Sistem_Parametreleri!$B$2) formülünü uygulayıp KMK-2026-1142 satırındaki tutarı gir.',
    ],
  },
  {
    id: 3,
    name: 'Anomali Avı',
    story: 'Hayalet siparişler gerçek kayıtların arasında saklanıyor. Kampanya kurallarını ihlal edenleri işaretle.',
    badges: ['Conditional Formatting / Koşullu Biçimlendirme', 'IF / EĞER', 'OR / YADA', 'AND / VE', 'Filter and Sort / Filtrele ve Sırala'],
    steps: [
      '`F` (`Iskonto_Orani`) sütununda **Conditional Formatting** kullanarak `%35` üzerindeki kampanya ihlallerini vurgula.',
      '`K2` (`Guvenlik_Durumu`) hücresine şu kuralı yaz ve aşağı çek: İskonto oranı `%35`\'ten (`Sistem_Parametreleri!$B$3`) büyükse **VEYA** (Adet `10`\'dan [`Sistem_Parametreleri!$B$4`] büyük **VE** Ödeme Durumu `"Beklemede"` ise) `"SUPHELI"`, aksi halde `"NORMAL"` yazdır.',
      'Tabloyu `Guvenlik_Durumu = "SUPHELI"` olarak filtrele ve `KDV_Dahil_Tutar` (`J`) sütununu büyükten küçüğe sırala. En yüksek tutarlı şüpheli siparişin **`Siparis_ID`** kodunu gir.',
    ],
    type: 'text',
    answer: 'KMK-2026-1287',
    traps: [
      {
        match: (n) => n.startsWith('KMK-2026-') && n !== 'KMK-2026-1287',
        message: "Girdiğin kayıt en yüksek tutarlı şüpheli sipariş değil. Guvenlik_Durumu sütununu 'SUPHELI' olarak filtrelediğinden ve KDV_Dahil_Tutar sütununu büyükten küçüğe sıraladığından emin ol.",
      },
    ],
    hints: [
      "K sütununda IF (EĞER), OR (YADA) ve AND (VE) fonksiyonlarını birlikte kullanarak kural dışı kayıtları 'SUPHELI' olarak etiketle.",
      "K2 hücresine =IF(OR(F2>Sistem_Parametreleri!$B$3; AND(E2>Sistem_Parametreleri!$B$4; G2=\"Beklemede\")); \"SUPHELI\"; \"NORMAL\") yaz. 'SUPHELI' filtreleyip J sütununu büyükten küçüğe sırala.",
    ],
  },
  {
    id: 4,
    name: 'Hasar Tespiti',
    story: 'Saldırının ana hedefi belli oldu: mobil kanal. Hasarın boyutunu çok koşullu fonksiyonlarla ölç.',
    badges: ['COUNTIFS / ÇOKEĞERSAY', 'SUMIFS / ÇOKEĞERETOPLA', 'AVERAGEIFS / ÇOKEĞERORTALAMA'],
    steps: [
      'Saldırının ana hedefi olan **`Mobil_App`** kanalındaki `"SUPHELI"` siparişlerin adedini (`COUNTIFS`), toplam tutarını (`SUMIFS`) ve ortalama tutarını (`AVERAGEIFS`) hesapla.',
      '`Mobil_App` kanalındaki `"SUPHELI"` siparişlerin **ortalama KDV dahil tutarını** tam sayıya yuvarlayarak gir.',
    ],
    type: 'numeric',
    answer: '110722',
    tolerance: 1,
    traps: [
      {
        match: (n) => n === '2435880',
        message: 'Mobil_App kanalındaki şüpheli siparişlerin toplam tutarını (SUMIFS) buldun! Şifre için AVERAGEIFS (ÇOKEĞERORTALAMA) kullanarak ortalama tutarı girmelisin.',
      },
      {
        match: (n) => n === '22',
        message: 'Şüpheli sipariş adedini (COUNTIFS = 22) doğru buldun! Şimdi AVERAGEIFS (ÇOKEĞERORTALAMA) ile ortalama tutarı hesapla.',
      },
    ],
    hints: [
      'Çok koşullu analiz için COUNTIFS (ÇOKEĞERSAY), SUMIFS (ÇOKEĞERETOPLA) ve AVERAGEIFS (ÇOKEĞERORTALAMA) fonksiyonlarını kullan.',
      '=AVERAGEIFS(J2:J361; D2:D361; "Mobil_App"; K2:K361; "SUPHELI") formülünü uygula ve çıkan sonucu tam sayıya yuvarlayarak gir.',
    ],
  },
  {
    id: 5,
    name: 'Uç Değer Kontrolü',
    story: 'Sahte siparişler uç değerlerde iz bırakır. Tutar dağılımının sınırlarını ölç.',
    badges: ['SUM / TOPLA', 'AVERAGE / ORTALAMA', 'MAX / MAK', 'MIN / MİN'],
    steps: [
      'Filtreleri temizle ve tüm `KDV_Dahil_Tutar` (`J2:J361`) sütunu üzerinde genel toplam (`SUM`), ortalama (`AVERAGE`), en yüksek (`MAX`) ve en düşük (`MIN`) sipariş tutarlarını hesapla.',
      'En yüksek sipariş tutarı (`MAX`) ile en düşük sipariş tutarı (`MIN`) arasındaki farkı (`MAX - MIN`) tam sayı olarak gir.',
    ],
    type: 'numeric',
    answer: '329460',
    tolerance: 1,
    traps: [
      {
        match: (n) => n === '331200',
        message: 'En yüksek sipariş tutarını (MAX) doğru buldun! Şifre için bu değerden en düşük sipariş tutarını (MIN) çıkarmalısın.',
      },
      {
        match: (n) => n === '1740',
        message: 'En düşük sipariş tutarını (MIN) doğru buldun! Şifre için MAX değerinden MIN değerini çıkarmalısın.',
      },
    ],
    hints: [
      'KDV_Dahil_Tutar (J) sütunu üzerinde MAX (MAK) ve MIN (MİN) fonksiyonlarını uygulayarak uç değerleri bul.',
      '=MAX(J2:J361) - MIN(J2:J361) formülüyle en yüksek ve en düşük sipariş tutarı arasındaki farkı hesapla.',
    ],
  },
  {
    id: 6,
    name: 'Çekirdek Kilit',
    story: 'Son kasa. Saldırının zirve noktasını görselleştir ve çekirdek kilidin şifresini bul.',
    badges: ['Pivot Table / Özet Tablo', 'Çizgi Grafik / Line Chart', 'Sütun Grafik / Column Chart'],
    steps: [
      'Temizlenmiş ana tablodan (`A1:K361`) yeni bir sekmede **Pivot Table (Özet Tablo)** oluştur ve Rapor Filtresi alanına `Guvenlik_Durumu = "SUPHELI"` filtresi uygula.',
      '**Çizgi Grafik (Line Chart)** ile saldırının hangi günde zirve yaptığını, **Sütun Grafik (Column Chart)** ile de şüpheli siparişlerde toplam KDV dahil tutarı en yüksek olan **ürün kodunu** (`Temiz_Urun_Kodu`) tespit et.',
      '`Sistem_Parametreleri` sekmesindeki ürün kurtarma anahtarı tablosuna gidip zirve yapan o ürüne karşılık gelen **Son Kasa Şifresini** gir.',
    ],
    type: 'text',
    answer: 'KMK24918',
    traps: [
      {
        match: (n) => n === 'KMK90412',
        message: "URN-101 yalnızca filtresiz genel satışlarda lider! Pivot Table'da Guvenlik_Durumu = 'SUPHELI' filtresini aktif edip grafiğe tekrar bak.",
      },
      {
        match: (n) => n === 'URN-118' || n === 'URN118',
        message: 'Zirve yapan şüpheli ürünü (URN-118) doğru yakaladın! Şimdi Sistem_Parametreleri sekmesindeki tablodan bu ürüne ait Son Kasa Şifresini gir.',
      },
    ],
    hints: [
      "Temizlenen tablodan Pivot Table oluştur, Guvenlik_Durumu = 'SUPHELI' filtresi uygula ve Sütun Grafik (Column Chart) ile ürünleri karşılaştır.",
      "Pivot Table'da Filtre: Guvenlik_Durumu = 'SUPHELI', Satırlar: Temiz_Urun_Kodu, Değerler: KDV_Dahil_Tutar (Toplam) seç. Grafikte zirve yapan ürünün kodunu Sistem_Parametreleri sekmesindeki tablodan bul.",
    ],
  },
];
