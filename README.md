# 🎓 İÜC GPA Hesaplayıcı

<div align="center">
  <img src="public/favicon.svg" alt="İÜC GPA Logo" width="120" />
  <br/><br/>
  <strong>İstanbul Üniversitesi-Cerrahpaşa (İÜC) Öğrencileri İçin Gelişmiş Not Ortalaması Hesaplama Uygulaması</strong>
  <br/>
  <a href="https://iucgpa.com.tr">iucgpa.com.tr</a>
  <br/><br/>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" />
</div>

<br/>

## 🌟 Proje Hakkında
**İÜC GPA Hesaplayıcı**, Cerrahpaşa öğrencilerinin karmaşık müfredat yapıları arasında kaybolmadan, güncel dönem notlarını (AGO) ve genel not ortalamalarını (AGNO) anında, en doğru şekilde hesaplamalarını sağlayan modern bir web uygulamasıdır. 

Mühendislik, Tıp, Diş Hekimliği gibi sayısız bölümün resmi AKTS ve kredi sistemine **%100 uyumlu** çalışır.

## ✨ Öne Çıkan Özellikler
* **Optik form gibi not girişi:** Harf notunu kutucuğa dokunarak işaretle; dönem (AGO) ve genel (AGNO) ortalaman anında hesaplanır.
* **Tüm bölümler:** 24 bölümün 2025-2026 müfredatı uygulamanın içindedir.
* **Sunucusuz:** Hesap yok, notlar yalnızca tarayıcıda saklanır. İlk açılıştan sonra internetsiz de çalışır.
* **Ders taşıma:** Alttan veya üstten aldığın dersi arayıp aldığın döneme ekle.
* **Not kartı:** Dönem dönem döküm, PDF olarak indirme.
* **AKTS veya kredi ağırlığı, açık / koyu tema, yedek indirme ve yükleme.**

## 🧱 Nasıl Çalışır?

Statik bir sitedir; notlar `localStorage` içinde, sayfa ve müfredatlar service worker önbelleğinde durur. Başka cihaza geçmek için Ayarlar'dan yedek indirip yüklenir.

| Yer | Görev |
| --- | --- |
| `src/lib/doc.js` | Not belgesi ve birleştirme kuralları |
| `src/lib/gpa.js`, `src/lib/curriculum.js` | Ortalama hesabı, müfredat ve ders taşıma |
| `src/lib/storage.js` | Cihaz kayıtları, yedek, eski sürümden devralma |
| `src/hooks/useGrades.js` | Seçili bölüm ve notlar |

## 🛠 Kurulum & Geliştirme

```bash
git clone https://github.com/AriceNn/iuc-ce-gpa-calc.git
cd iuc-ce-gpa-calc
npm install
npm run dev
```

Uygulama `http://localhost:5173/` adresinde çalışır. Testler: `npm test`

## 📄 Lisans
Bu proje, İstanbul Üniversitesi-Cerrahpaşa öğrencilerine kolaylık sağlamak amacıyla bağımsız olarak geliştirilmiştir. Resmi sistem yerine geçmez. Tüm hakları ve kaynak kodları geliştiricilere aittir.

---
*Öğrenciler tarafından, öğrenciler için tasarlandı.* 🤍
