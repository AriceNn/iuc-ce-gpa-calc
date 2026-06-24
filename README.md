# İÜC GPA Calculator

İstanbul Üniversitesi-Cerrahpaşa (İÜC) Bilgisayar Mühendisliği öğrencileri için özel olarak geliştirilmiş modern, hızlı ve güvenli Not Ortalaması Hesaplama uygulaması. 

Öğrenciler aldıkları dersleri seçebilir, harf notlarını girebilir ve Dönem Ortalaması ile Genel Not Ortalaması (GANO) değerlerini anlık olarak görüntüleyebilirler.

## 🚀 Özellikler

- **Anlık Hesaplama:** Seçilen derslere ve girilen notlara göre anında GPA hesabı.
- **Kişiselleştirilmiş Deneyim:** Supabase altyapısı sayesinde her öğrencinin kendi notları kendi hesabında şifrelenerek saklanır.
- **Oturum Yönetimi:** E-posta/Şifre veya Google hesabı ile güvenli giriş (OAuth).
- **Otomatik Kayıt:** Bulut destekli senkronizasyon ve çevrimdışı çalışma için yerel depolama (localStorage) desteği.
- **Modern Tasarım:** İÜC kurumsal renklerine sadık kalınarak hazırlanmış duyarlı (responsive) UI. Telefon, tablet ve masaüstünde sorunsuz çalışır.

## 🛠️ Teknolojiler

- **Frontend:** React, Vite
- **Stil & Tasarım:** Vanilla CSS (Özel Tasarım Sistemi)
- **Backend & Veritabanı:** Supabase (PostgreSQL, Authentication)
- **Deployment:** Netlify / Cloudflare Pages

## 💻 Kurulum (Geliştiriciler İçin)

Projeyi kendi bilgisayarınızda çalıştırmak isterseniz:

1. Repoyu bilgisayarınıza klonlayın:
   ```bash
   git clone https://github.com/AriceNn/iuc-ce-gpa-calc.git
   ```

2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

3. Ana dizine `.env.local` adlı bir dosya açın ve Supabase bilgilerinizi ekleyin:
   ```env
   VITE_SUPABASE_URL=sizin_supabase_proje_urlniz
   VITE_SUPABASE_ANON_KEY=sizin_supabase_anon_keyiniz
   ```

4. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

## 📄 Veritabanı Şeması (Supabase)

Projeyi kurarken Supabase SQL Editor üzerinden aşağıdaki tabloyu oluşturmanız gerekir:

```sql
create table user_grades (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  course_code text not null,
  semester int not null,
  grade text,
  selected boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, course_code)
);

alter table user_grades enable row level security;
create policy "Users can manage their own grades" on user_grades for all using (auth.uid() = user_id);
```
