# Veritabani Semasi

Bu dokuman Student Budget Coach MVP'nin Supabase Postgres tablolarini aciklar. Semanin kendisi `supabase/migrations/` altindaki SQL dosyalaridir; ikisi ayrisirsa migration gecerlidir.

## Kisa Mimari Not

Supabase Auth, kimlik dogrulama ve session yonetimini kendi `auth.users` tablosu uzerinden yonetir. Uygulama tarafindaki `public.users` tablosu, auth kullanicisina ait profil ve uygulama ayarlarini tutar.

Mobile uygulama finansal kayitlari dogrudan Supabase tablolarina yazmaz. Login, register, logout ve session islemleri Supabase SDK ile yapilir; mobile, Supabase access token'ini FastAPI'ye `Authorization: Bearer <token>` header'i ile gonderir. FastAPI token'dan authenticated `user_id` bilgisini cikarir ve gelir, gider, butce, dashboard ve insights islemlerini Supabase Postgres uzerinde yonetir.

Para alanlari icin `numeric(12,2)` veya benzeri decimal yaklasimi onerilir. Tarih alanlarinda kaydin is tarihi icin `date`, audit alanlari icin `created_at` ve `updated_at`, aylik ozetler icin `period_month` kullanilir.

## Tablo Ozeti

| Tablo | Amac |
| --- | --- |
| `users` | Supabase Auth kullanicisinin profil ve uygulama bilgilerini tutar. |
| `categories` | Sistem varsayilan ve kullaniciya ozel gelir/gider kategorilerini tutar. |
| `expenses` | Kullanici gider kayitlarini tutar. |
| `incomes` | Kullanici gelir kayitlarini tutar. |
| `budgets` | Kullanici aylik butce hedeflerini tutar. |
| `insights` | MVP'de olusturulmaz; asagidaki tanim ileride gerekirse diye durur. |

## Tablo Detaylari

### users

- **Amac:** Supabase Auth kullanicisinin uygulama profilini ve temel tercihlerini tutar.
- **Temel kolonlar:**
  - `id`: `uuid`, primary key, Supabase Auth user id ile ayni deger.
  - `email`: `text`, opsiyonel profil goruntuleme ve destek amacli.
  - `full_name`: `text`, zorunlu. Kayit sirasinda gonderilen addan, yoksa e-postanin ilk bolumunden alinir.
  - `school_name`: `text`, opsiyonel.
  - `currency`: `text`, varsayilan `TRY`.
  - `created_at`: `timestamptz`.
  - `updated_at`: `timestamptz`.
- **Primary key / foreign key notu:**
  - Primary key: `id`.
  - `id`, Supabase `auth.users.id` ile eslesen UUID olarak dusunulur.
- **Onemli validasyon notlari:**
  - `currency` MVP'de yalnizca `TRY` olabilir.
  - Profil, `auth.users` tablosuna kayit eklenince trigger ile otomatik olusur.
  - `full_name` bos string olmamalidir.
  - Kullanici sadece kendi profil kaydini okuyup guncelleyebilmelidir.

### categories

- **Amac:** Gider ve gelir kayitlarinda kullanilacak kategorileri tutar. Hem sistem varsayilan kategorileri hem kullanici ozel kategorileri destekler.
- **Temel kolonlar:**
  - `id`: `uuid`, primary key.
  - `user_id`: `uuid`, nullable. Kullanici ozel kategorilerde `users.id`.
  - `name`: `text`.
  - `type`: `text`, ornek degerler: `expense`, `income`.
  - `slug`: `text`, ornek: `food`, `transport`, `scholarship`.
  - `is_system`: `boolean`, sistem varsayilan kategori mi?
  - `created_at`: `timestamptz`.
  - `updated_at`: `timestamptz`.
- **Primary key / foreign key notu:**
  - Primary key: `id`.
  - Foreign key: `user_id -> users.id`, nullable.
  - `is_system = true` kayitlarda `user_id` null olabilir.
- **Onemli validasyon notlari:**
  - `type` sadece desteklenen kategori tiplerinden biri olmalidir.
  - Sistem kategorileri tum kullanicilar tarafindan okunabilir.
  - Kullanici ozel kategorileri sadece sahibi tarafindan yonetilebilir.
  - Ayni kullanici icin ayni `type` ve `slug` tekrar etmemelidir.

### expenses

- **Amac:** Kullanici gider kayitlarini tutar.
- **Temel kolonlar:**
  - `id`: `uuid`, primary key.
  - `user_id`: `uuid`, zorunlu.
  - `category_id`: `uuid`, zorunlu.
  - `category_type`: `text`, sabit deger. Kaydin yanlis turde bir kategoriye baglanmasini engeller.
  - `amount`: `numeric(12,2)`, zorunlu.
  - `expense_date`: `date`, giderin gerceklestigi tarih.
  - `note`: `text`, opsiyonel.
  - `created_at`: `timestamptz`.
  - `updated_at`: `timestamptz`.
- **Primary key / foreign key notu:**
  - Primary key: `id`.
  - Foreign key: `user_id -> users.id`.
  - Foreign key: `(category_id, category_type) -> categories (id, type)`.
- **Onemli validasyon notlari:**
  - `amount` pozitif decimal deger olmalidir.
  - `expense_date` ISO 8601 tarih olarak API'den alinip `date` tipinde saklanmalidir.
  - Kullanici sadece kendi gider kayitlarini okuyup yazabilmelidir.
  - Secilen kategori `type = expense` olmalidir.

### incomes

- **Amac:** Kullanici gelir kayitlarini tutar.
- **Temel kolonlar:**
  - `id`: `uuid`, primary key.
  - `user_id`: `uuid`, zorunlu.
  - `category_id`: `uuid`, zorunlu.
  - `category_type`: `text`, sabit deger. Kaydin yanlis turde bir kategoriye baglanmasini engeller.
  - `amount`: `numeric(12,2)`, zorunlu.
  - `income_date`: `date`, gelirin alindigi tarih.
  - `note`: `text`, opsiyonel.
  - `created_at`: `timestamptz`.
  - `updated_at`: `timestamptz`.
- **Primary key / foreign key notu:**
  - Primary key: `id`.
  - Foreign key: `user_id -> users.id`.
  - Foreign key: `(category_id, category_type) -> categories (id, type)`.
- **Onemli validasyon notlari:**
  - `amount` pozitif decimal deger olmalidir.
  - `income_date` ISO 8601 tarih olarak API'den alinip `date` tipinde saklanmalidir.
  - Kullanici sadece kendi gelir kayitlarini okuyup yazabilmelidir.
  - Secilen kategori `type = income` olmalidir.

### budgets

- **Amac:** Kullanici aylik butce hedeflerini tutar.
- **Temel kolonlar:**
  - `id`: `uuid`, primary key.
  - `user_id`: `uuid`, zorunlu.
  - `period_month`: `date`, ayin ilk gunu olarak saklanir. Ornek: `2026-07-01`.
  - `target_amount`: `numeric(12,2)`, zorunlu.
  - `created_at`: `timestamptz`.
  - `updated_at`: `timestamptz`.
- **Primary key / foreign key notu:**
  - Primary key: `id`.
  - Foreign key: `user_id -> users.id`.
  - `user_id` + `period_month` unique.
- **Onemli validasyon notlari:**
  - `target_amount` `0` veya pozitif decimal deger olmalidir.
  - Her kullanici icin ayni ayda tek butce hedefi olmalidir.
  - API'deki `month` degeri `YYYY-MM` formatindan `period_month` tarihine donusturulebilir.

### insights

- **Amac:** MVP'de opsiyonel olarak spending insight snapshot veya cache kayitlarini tutar. Ilk surumde insight'lar dinamik hesaplanabilir; tablo gerekirse tekrar hesaplama maliyetini azaltmak icin kullanilir.
- **Temel kolonlar:**
  - `id`: `uuid`, primary key.
  - `user_id`: `uuid`, zorunlu.
  - `period_month`: `date`, ayin ilk gunu olarak saklanir.
  - `type`: `text`, ornek: `top_category`, `budget_warning`.
  - `severity`: `text`, ornek: `info`, `warning`, `success`, `danger`.
  - `title`: `text`.
  - `message`: `text`.
  - `payload`: `jsonb`, kategori, tutar veya ek hesaplama verileri.
  - `created_at`: `timestamptz`.
- **Primary key / foreign key notu:**
  - Primary key: `id`.
  - Foreign key: `user_id -> users.id`.
- **Onemli validasyon notlari:**
  - `type` ve `severity` desteklenen sabit degerlerden biri olmalidir.
  - `payload` icinde para alanlari decimal yaklasimina uygun sayisal degerlerle tutulmalidir.
  - Kullanici sadece kendi insight kayitlarini okuyabilmelidir.

## Iliski Ozeti

```text
auth.users.id
  -> public.users.id
       -> expenses.user_id
       -> incomes.user_id
       -> budgets.user_id
       -> insights.user_id

categories.id
  -> expenses.category_id
  -> incomes.category_id
```

- `users.id`, Supabase Auth kullanici id'siyle eslesen ana uygulama kullanici kimligidir.
- `expenses`, `incomes`, `budgets` ve `insights` kayitlari mutlaka bir `users.id` ile iliskilidir.
- `categories`, sistem kategorileri icin ortak okunabilir; kullanici ozel kategorileri icin `user_id` ile sahiplik tasir.

## RLS ve Guvenlik Notlari

- Her kullanici sadece kendi kayitlarini okuyup yazabilmelidir.
- Temel RLS politika yaklasimi: `auth.uid() = user_id`.
- `users` tablosunda kullanici sadece `id = auth.uid()` olan profilini okuyup guncelleyebilmelidir.
- `expenses`, `incomes`, `budgets` ve `insights` tablolarinda `user_id = auth.uid()` kosulu temel alinmalidir.
- `categories` icin sistem kategorileri okunabilir olmalidir; kullanici ozel kategorileri sadece sahibi tarafindan olusturulup guncellenebilmelidir.
- FastAPI istekleri Supabase JWT dogrulamasi ile authenticated `user_id` baglaminda calismalidir.
- `anon` rolunun hicbir tabloya erisimi yoktur.
- FastAPI tablo sahibi olarak baglanir ama her istekte `authenticated` rolune gecer, boylece RLS uygulanir. Backend sorgulari yine de `user_id` ile filtrelenmelidir.
- Service role key sadece backend ortaminda tutulmali, mobile uygulamaya verilmemelidir.

## Indeksler

- `expenses (user_id, expense_date desc)`
- `expenses (category_id)`
- `incomes (user_id, income_date desc)`
- `incomes (category_id)`
- `budgets (user_id, period_month)`: unique kisitindan gelir.

## MVP Kapsam Notu

- Ilk MVP'de `insights` tablosu zorunlu degildir; spending insight, kategori ozeti ve aylik trend endpointleri dinamik sorgularla hesaplanabilir.
- Banka entegrasyonu, coklu para birimi, abonelik takibi ve gelismis AI onerileri MVP disindadir.
- Finansal kayitlar mobile tarafindan dogrudan Supabase tablolarina yazilmayacak, FastAPI API layer uzerinden yonetilecektir.

## Migration Calistirma

Supabase projesi acildiktan sonra repo kokunde:

```bash
npx supabase login
npx supabase link --project-ref <proje-ref>
npx supabase db push
```

Var olan bir migration dosyasi `main`'e girdikten sonra degistirilmez, yeni dosya eklenir. Kategori veya gelir kaynagi eklenirken `backend/app/schemas/common.py` ile ayni anda yeni bir migration yazilir.
