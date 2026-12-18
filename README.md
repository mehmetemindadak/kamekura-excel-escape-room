# 🎆 Kamekura Excel Escape Room

**Yılbaşı Siber Sabotaj Kurtarma Operasyonu** — 6 odalı, interaktif Excel veri analizi ve formül tabanlı kaçış oyunu.

E-ticaret platformu Kamekura'nın veritabanı yılbaşı kampanyası sırasında zehirlendi. Veri Kurtarma Uzmanı olarak elindeki Excel dosyasını temizleyip analiz ederek 6 güvenlik odasının kilidini aç ve sistemi **30 dakika** içinde kurtar!

## 🌐 Canlı Demo

[Oyunu Tarayıcıda Aç](https://kamekurayilbasioperasyonu.netlify.app)

## 🎮 Oyun Yapısı ve Kapsanan Excel Becerileri

Oyuncular `Kamekura_Yilbasi_Kurtarma.xlsx` dosyasını indirir, her odanın görevini Excel'de çözer ve bulduğu şifreyi terminale girer.

| Oda | Konu | Kapsanan Beceriler |
|---|---|---|
| 1 | Veri Temizleme | `TRIM`, Remove Duplicates / Yinelenenleri Kaldırma |
| 2 | Katalog Eşleştirme | `XLOOKUP` / `VLOOKUP`, mutlak `$` başvuruları |
| 3 | Anomali Tespiti | `IF`, `OR`, `AND`, Koşullu Biçimlendirme, Filtreleme |
| 4 | Hasar Analizi | `COUNTIFS`, `SUMIFS`, `AVERAGEIFS` |
| 5 | Uç Değer Kontrolü | `SUM`, `AVERAGE`, `MAX`, `MIN` |
| 6 | Çekirdek Kilit Çözümü | Pivot Table (Özet Tablo), Çizgi ve Sütun Grafikleri, filtreleme |

Oyun ayrıca ipucu sistemi (puan düşürür), hız bonusu, akıllı hata uyarıları, canlı liderlik tablosu, Gece/Gündüz modu ve ses efektleri içerir.

> Şifreleri kendin bulmalısın — iyi şanslar! 🔐

## 🛠️ Kullanılan Teknolojiler

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- Web Audio API (ses efektleri)
- HTML5 Canvas (havai fişekler)
- Firebase Realtime Database (gerçek zamanlı liderlik tablosu)

## 🚀 Yerelde Çalıştırma

```bash
git clone https://github.com/mehmetemindadak/kamekura-excel-escape-room.git
cd kamekura-excel-escape-room
npm install
npm run dev
```

Production çıktısı için:

```bash
npm run build
npm run preview
```

## 👨‍💻 Geliştirici Notu

Bu proje, **Veri Bilimi Komitesi** Excel atölyesi kapsamında geliştirilmiştir.

## 📄 Lisans

[MIT](LICENSE) lisansı altında dağıtılmaktadır.
