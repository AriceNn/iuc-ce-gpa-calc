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
* **Sunucuya bağımlı değil:** Notlar önce cihaza yazılır. Hesap açmadan, internetsiz ve sunucu kapalıyken de çalışır.
* **İsteğe bağlı hesap:** Giriş yapılırsa notlar cihazlar arasında eşitlenir. Çevrimdışı yapılan değişiklikler sonradan ders bazında birleştirilir.
* **Ders taşıma:** Alttan veya üstten aldığın dersi arayıp aldığın döneme ekle.
* **Not kartı:** Dönem dönem döküm, PDF olarak indirme.
* **AKTS veya kredi ağırlığı, açık / koyu tema, yedek indirme ve yükleme.**

## 🧱 Nasıl Çalışır?

```
Tarayıcı (asıl veri: localStorage, sayfa ve müfredatlar: service worker)
   │  isteğe bağlı eşitleme, sunucu yoksa kendiliğinden yeniden dener
   ▼
/api (Vercel Function) ──► Postgres
```

| Yer | Görev |
| --- | --- |
| `src/lib/doc.js` | Not belgesi ve birleştirme kuralları (tarayıcı ve sunucu ortak kullanır) |
| `src/lib/gpa.js`, `src/lib/curriculum.js` | Ortalama hesabı, müfredat ve ders taşıma |
| `src/lib/storage.js` | Cihaz kayıtları, yedek, eski sürümden devralma |
| `src/hooks/useGrades.js` | Kaydetme ve eşitleme |
| `server/` | Hesaplar (better-auth) ve `/api/sync` |

## 🛠 Kurulum & Geliştirme

```bash
git clone https://github.com/AriceNn/iuc-ce-gpa-calc.git
cd iuc-ce-gpa-calc
npm install
npm run dev
```

Uygulama `http://localhost:5173/` adresinde, `/api` ile birlikte çalışır. Ortam değişkeni vermezsen yalnızca cihazda kayıt yapar.

Testler (sunucu testleri boş bir Postgres ister, **içindekileri siler**; verilmezse atlanır):

```bash
TEST_DATABASE_URL=postgres://localhost/iuc_test npm test
```

## ☁️ Hesap ve Eşitlemeyi Açma (Vercel)

Tablolar ilk istekte kendiliğinden oluşur. Değişkenleri ekledikten sonra projeyi yeniden deploy et.

1. **Veritabanı:** Vercel projesi → Storage → Neon. `DATABASE_URL` otomatik eklenir. Neon boştayken uykuya geçer ama ilk istekte kendiliğinden uyanır; elle açmak gerekmez. Ayrıca `api/maintenance.js` her gün bir kez çalışıp süresi geçmiş kayıtları temizler; böylece uzun tatillerde bile veritabanı hareketsiz kalmaz.
2. **Oturum anahtarı:** `BETTER_AUTH_SECRET` = `openssl rand -base64 32` çıktısı.
3. **Google ile giriş (isteğe bağlı):** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Google Cloud'daki yönlendirme adresi: `https://www.iucgpa.com.tr/api/auth/callback/google`
4. **Şifre sıfırlama e-postası (isteğe bağlı):** [Resend](https://resend.com) üzerinden `RESEND_API_KEY` ve `MAIL_FROM`.

Tanımlanmayan özelliğin düğmesi arayüzde görünmez.

## 📄 Lisans
Bu proje, İstanbul Üniversitesi-Cerrahpaşa öğrencilerine kolaylık sağlamak amacıyla bağımsız olarak geliştirilmiştir. Resmi sistem yerine geçmez. Tüm hakları ve kaynak kodları geliştiricilere aittir.

---
*Öğrenciler tarafından, öğrenciler için tasarlandı.* 🤍
