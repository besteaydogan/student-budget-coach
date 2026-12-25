# API Endpointleri

Bu dokuman Student Budget Coach MVP icin FastAPI backend tarafinda beklenen REST endpoint listesini tanimlar. Mobile uygulama React Native / Expo, auth ve temel kullanici kimligi Supabase Auth uzerinden yonetilecektir.

## Genel Notlar

- Base path onerisi: `/api/v1`
- Tum endpointler authenticated kullanici baglaminda calisir.
- Mobile tarafinda login/register akisi Supabase Auth SDK ile yonetilecektir. Backend icin MVP'de zorunlu `login` veya `register` endpointi tasarlanmaz.
- Mobile, backend isteklerinde Supabase access token'i `Authorization: Bearer <token>` header'i ile gonderir.
- Para alanlari JSON'da `number` olarak doner (metin degil). Backend hesaplamayi `Decimal` ile yapar. Isteklerde en fazla 2 ondalik basamak kabul edilir.
- Tarih alanlari ISO 8601 formatinda gonderilir. Ornek: `2026-07-07` veya zaman bilgisi gerekiyorsa `2026-07-07T12:30:00Z`.
- Request ve response orneklerinde alan adlari `snake_case` kullanir.
- Gecersiz ya da tanimsiz alan iceren istekler `422` doner.
- `PATCH` isteklerinde gonderilmeyen alan degismez. `note` ve `school_name` `null` gonderilerek silinebilir, diger alanlar `null` olamaz.
- `month` verilmeyen isteklerde mevcut ay `Europe/Istanbul` saatine gore belirlenir. Gelir ve gider listelerinde `month` verilmezse butun kayitlar doner.
- Sozlesmenin makine tarafindan okunan hali `docs/openapi.json` dosyasindadir. API degisince `backend/` icinde `python -m app.export_openapi` ile yenilenir.
- Coklu para birimi MVP disindadir; varsayilan para birimi kullanici profilindeki `currency` alanindan okunur.

## Mimari Karar: Supabase Auth + FastAPI API Layer

Supabase Auth yalnizca kimlik dogrulama ve session yonetimi icin kullanilacaktir. Mobile uygulama login, register, logout ve session islemlerini Supabase SDK ile yonetecektir.

Mobile uygulama, Supabase'den aldigi access token'i FastAPI endpointlerine `Authorization: Bearer <token>` header'i ile gonderecektir. FastAPI, Supabase JWT token'ini dogrulayarak authenticated `user_id` bilgisini cikaracaktir.

Gelir, gider, butce, dashboard ve insights islemleri FastAPI uzerinden yonetilecektir. Supabase Postgres ana veri kaynagi olarak kullanilacaktir. Mobile uygulama MVP'de finansal kayitlari dogrudan Supabase tablolarina yazmayacaktir.

Bu ayrim validation, business logic, aggregation ve insights hesaplamalarinin backend tarafinda merkezi kalmasini saglar.

```text
Mobile App -> Supabase Auth
Mobile App -> FastAPI API
FastAPI API -> Supabase Postgres
```

## Auth

### Auth Supabase Uzerinden Yonetilecek

- **Endpoint adi:** Supabase Auth
- **HTTP method:** Yok
- **Path:** Yok
- **Amac:** Kullanici kayit, giris, cikis, sifre sifirlama ve session yenileme islemleri Supabase Auth SDK ile mobile tarafta yonetilir.
- **Request body taslagi:**

```json
{
  "email": "student@example.com",
  "password": "strong_password"
}
```

- **Response body taslagi:**

```json
{
  "access_token": "supabase_jwt",
  "refresh_token": "supabase_refresh_token",
  "user": {
    "id": "uuid",
    "email": "student@example.com"
  }
}
```

- **Notlar / validasyonlar:**
  - Bu istek backend'e degil Supabase Auth'a yapilir.
  - Backend, Supabase JWT token'ini dogrulayarak kullaniciyi tanir.
  - MVP backend'inde `/auth/login` veya `/auth/register` endpointi zorunlu degildir.

## Profile

### Kullanici Profilini Getir

- **Endpoint adi:** Get current profile
- **HTTP method:** `GET`
- **Path:** `/api/v1/profile`
- **Amac:** Authenticated kullanicinin profil bilgilerini mobile uygulamaya doner.
- **Request body taslagi:** Yok
- **Response body taslagi:**

```json
{
  "id": "uuid",
  "user_id": "supabase_user_uuid",
  "full_name": "Ayse Yilmaz",
  "school_name": "Istanbul University",
  "currency": "TRY",
  "monthly_budget_target": 7500.0,
  "created_at": "2026-07-07T12:30:00Z",
  "updated_at": "2026-07-07T12:30:00Z"
}
```

- **Notlar / validasyonlar:**
  - `user_id` access token'dan gelen Supabase user id ile eslesmelidir.
  - Profil, kayit sirasinda veritabaninda otomatik olusur. Hesap silinmisse `401` doner.
  - `monthly_budget_target`, icinde bulunulan ayin butce hedefidir; hedef yoksa `0`.
  - `currency` MVP'de tek para birimi kullanilsa bile response icinde tutulur.

### Kullanici Profilini Guncelle

- **Endpoint adi:** Update current profile
- **HTTP method:** `PATCH`
- **Path:** `/api/v1/profile`
- **Amac:** Kullanici profil bilgilerini kismi olarak gunceller.
- **Request body taslagi:**

```json
{
  "full_name": "Ayse Yilmaz",
  "school_name": "Istanbul University",
  "currency": "TRY"
}
```

- **Response body taslagi:**

```json
{
  "id": "uuid",
  "user_id": "supabase_user_uuid",
  "full_name": "Ayse Yilmaz",
  "school_name": "Istanbul University",
  "currency": "TRY",
  "monthly_budget_target": 7500.0,
  "created_at": "2026-07-01T09:00:00Z",
  "updated_at": "2026-07-07T12:35:00Z"
}
```

- **Notlar / validasyonlar:**
  - `full_name` bos string olamaz.
  - `currency` MVP'de yalnizca `TRY` olabilir.
  - `monthly_budget_target` buradan degistirilemez; butce hedefi yalnizca `PUT /api/v1/budgets/current` ile yazilir.
  - Kullanici sadece kendi profilini guncelleyebilir.

## Income

### Gelir Listele

- **Endpoint adi:** List incomes
- **HTTP method:** `GET`
- **Path:** `/api/v1/incomes`
- **Amac:** Kullaniciya ait gelir kayitlarini listeler.
- **Request body taslagi:** Yok
- **Query parametreleri:**
  - `month`: ISO 8601 yil-ay formati, ornek `2026-07`
  - `source`: Opsiyonel gelir kaynagi filtresi
- **Response body taslagi:**

```json
{
  "items": [
    {
      "id": "uuid",
      "amount": 2500.0,
      "source": "scholarship",
      "income_date": "2026-07-01",
      "note": "Monthly scholarship",
      "created_at": "2026-07-01T09:00:00Z",
      "updated_at": "2026-07-01T09:00:00Z"
    }
  ],
  "total_amount": 2500.0
}
```

- **Notlar / validasyonlar:**
  - `amount` decimal/number ve `0` degerinden buyuk olmalidir.
  - `income_date` ISO 8601 tarih formatinda olmalidir.
  - Liste sadece authenticated kullanicinin kayitlarini dondurur.

### Gelir Ekle

- **Endpoint adi:** Create income
- **HTTP method:** `POST`
- **Path:** `/api/v1/incomes`
- **Amac:** Yeni gelir kaydi olusturur.
- **Request body taslagi:**

```json
{
  "amount": 2500.0,
  "source": "scholarship",
  "income_date": "2026-07-01",
  "note": "Monthly scholarship"
}
```

- **Response body taslagi:**

```json
{
  "id": "uuid",
  "amount": 2500.0,
  "source": "scholarship",
  "income_date": "2026-07-01",
  "note": "Monthly scholarship",
  "created_at": "2026-07-01T09:00:00Z",
  "updated_at": "2026-07-01T09:00:00Z"
}
```

- **Notlar / validasyonlar:**
  - `amount` zorunlu, decimal/number ve pozitif olmalidir.
  - `source` zorunludur. Kabul edilen degerler: `allowance`, `scholarship`, `part_time_job`, `freelance`, `family_support`, `other`.
  - `note` opsiyoneldir, en fazla 280 karakterdir.

### Gelir Guncelle

- **Endpoint adi:** Update income
- **HTTP method:** `PATCH`
- **Path:** `/api/v1/incomes/{income_id}`
- **Amac:** Mevcut gelir kaydini kismi olarak gunceller.
- **Request body taslagi:**

```json
{
  "amount": 2750.0,
  "source": "part_time_job",
  "income_date": "2026-07-05",
  "note": "Updated income note"
}
```

- **Response body taslagi:**

```json
{
  "id": "uuid",
  "amount": 2750.0,
  "source": "part_time_job",
  "income_date": "2026-07-05",
  "note": "Updated income note",
  "created_at": "2026-07-01T09:00:00Z",
  "updated_at": "2026-07-07T13:00:00Z"
}
```

- **Notlar / validasyonlar:**
  - `income_id` UUID formatinda olmalidir.
  - Kayit authenticated kullaniciya ait degilse `404` veya `403` donmelidir.
  - Gonderilen alanlar ayni create validasyonlarina tabidir.

### Gelir Sil

- **Endpoint adi:** Delete income
- **HTTP method:** `DELETE`
- **Path:** `/api/v1/incomes/{income_id}`
- **Amac:** Gelir kaydini siler.
- **Request body taslagi:** Yok
- **Response body taslagi:**

```json
{
  "deleted": true,
  "id": "uuid"
}
```

- **Notlar / validasyonlar:**
  - `income_id` UUID formatinda olmalidir.
  - Kullanici yalnizca kendi gelir kaydini silebilir.

## Expense

### Gider Listele

- **Endpoint adi:** List expenses
- **HTTP method:** `GET`
- **Path:** `/api/v1/expenses`
- **Amac:** Kullaniciya ait gider kayitlarini listeler.
- **Request body taslagi:** Yok
- **Query parametreleri:**
  - `month`: ISO 8601 yil-ay formati, ornek `2026-07`
  - `category`: Opsiyonel kategori filtresi
- **Response body taslagi:**

```json
{
  "items": [
    {
      "id": "uuid",
      "amount": 120.5,
      "category": "food",
      "expense_date": "2026-07-06",
      "note": "Lunch",
      "created_at": "2026-07-06T10:30:00Z",
      "updated_at": "2026-07-06T10:30:00Z"
    }
  ],
  "total_amount": 120.5
}
```

- **Notlar / validasyonlar:**
  - `amount` decimal/number ve pozitif olmalidir.
  - `expense_date` ISO 8601 tarih formatinda olmalidir.
  - Liste sadece authenticated kullanicinin kayitlarini dondurur.

### Gider Ekle

- **Endpoint adi:** Create expense
- **HTTP method:** `POST`
- **Path:** `/api/v1/expenses`
- **Amac:** Yeni gider kaydi olusturur.
- **Request body taslagi:**

```json
{
  "amount": 120.5,
  "category": "food",
  "expense_date": "2026-07-06",
  "note": "Lunch"
}
```

- **Response body taslagi:**

```json
{
  "id": "uuid",
  "amount": 120.5,
  "category": "food",
  "expense_date": "2026-07-06",
  "note": "Lunch",
  "created_at": "2026-07-06T10:30:00Z",
  "updated_at": "2026-07-06T10:30:00Z"
}
```

- **Notlar / validasyonlar:**
  - `amount` zorunlu, decimal/number ve pozitif olmalidir.
  - `category` zorunludur. Kabul edilen degerler: `food`, `transport`, `social`, `bills`, `education`, `rent`, `groceries`, `other`.
  - `note` opsiyoneldir, en fazla 280 karakterdir.

### Gider Guncelle

- **Endpoint adi:** Update expense
- **HTTP method:** `PATCH`
- **Path:** `/api/v1/expenses/{expense_id}`
- **Amac:** Mevcut gider kaydini kismi olarak gunceller.
- **Request body taslagi:**

```json
{
  "amount": 135.0,
  "category": "food",
  "expense_date": "2026-07-06",
  "note": "Lunch and coffee"
}
```

- **Response body taslagi:**

```json
{
  "id": "uuid",
  "amount": 135.0,
  "category": "food",
  "expense_date": "2026-07-06",
  "note": "Lunch and coffee",
  "created_at": "2026-07-01T09:00:00Z",
  "updated_at": "2026-07-07T13:10:00Z"
}
```

- **Notlar / validasyonlar:**
  - `expense_id` UUID formatinda olmalidir.
  - Kayit authenticated kullaniciya ait degilse `404` veya `403` donmelidir.
  - Gonderilen alanlar ayni create validasyonlarina tabidir.

### Gider Sil

- **Endpoint adi:** Delete expense
- **HTTP method:** `DELETE`
- **Path:** `/api/v1/expenses/{expense_id}`
- **Amac:** Gider kaydini siler.
- **Request body taslagi:** Yok
- **Response body taslagi:**

```json
{
  "deleted": true,
  "id": "uuid"
}
```

- **Notlar / validasyonlar:**
  - `expense_id` UUID formatinda olmalidir.
  - Kullanici yalnizca kendi gider kaydini silebilir.

## Budget

### Butce Hedefini Getir

- **Endpoint adi:** Get monthly budget
- **HTTP method:** `GET`
- **Path:** `/api/v1/budgets/current`
- **Amac:** Aktif ay icin kullanicinin butce hedefini ve kullanim durumunu getirir.
- **Request body taslagi:** Yok
- **Query parametreleri:**
  - `month`: Opsiyonel ISO 8601 yil-ay formati, ornek `2026-07`. Gonderilmezse mevcut ay kullanilir.
- **Response body taslagi:**

```json
{
  "id": "uuid",
  "month": "2026-07",
  "target_amount": 7500.0,
  "spent_amount": 3120.5,
  "remaining_amount": 4379.5,
  "usage_percent": 41.61,
  "created_at": "2026-07-01T08:00:00Z",
  "updated_at": "2026-07-07T13:15:00Z"
}
```

- **Notlar / validasyonlar:**
  - `month` yil-ay formatinda olmalidir.
  - `target_amount`, `spent_amount` ve `remaining_amount` decimal/number olarak doner.
  - Butce asilirsa `remaining_amount` eksi doner, `usage_percent` 100'u gecer.
  - Butce hedefi yoksa ya da `0` ise `usage_percent` `0` doner.
  - Butce hedefi yoksa `target_amount` `0`; `id`, `created_at` ve `updated_at` `null` doner.

### Butce Hedefi Olustur veya Guncelle

- **Endpoint adi:** Upsert monthly budget
- **HTTP method:** `PUT`
- **Path:** `/api/v1/budgets/current`
- **Amac:** Belirli ay icin butce hedefi olusturur veya mevcut hedefi gunceller.
- **Request body taslagi:**

```json
{
  "month": "2026-07",
  "target_amount": 7500.0
}
```

- **Response body taslagi:**

```json
{
  "id": "uuid",
  "month": "2026-07",
  "target_amount": 7500.0,
  "spent_amount": 3120.5,
  "remaining_amount": 4379.5,
  "usage_percent": 41.61,
  "created_at": "2026-07-01T09:00:00Z",
  "updated_at": "2026-07-07T13:20:00Z"
}
```

- **Notlar / validasyonlar:**
  - `target_amount` decimal/number ve `0` degerinden buyuk veya esit olmalidir.
  - Ayni kullanici ve ay icin tek aktif butce hedefi olmalidir.
  - `month` gonderilmezse mevcut ay kullanilabilir.

## Dashboard

### Dashboard Ozeti Getir

- **Endpoint adi:** Get dashboard summary
- **HTTP method:** `GET`
- **Path:** `/api/v1/dashboard/summary`
- **Amac:** Dashboard ekrani icin aylik gelir, gider, butce ve son islem ozetini tek response ile doner.
- **Request body taslagi:** Yok
- **Query parametreleri:**
  - `month`: Opsiyonel ISO 8601 yil-ay formati, ornek `2026-07`
- **Response body taslagi:**

```json
{
  "month": "2026-07",
  "total_income": 6500.0,
  "total_expense": 3120.5,
  "net_balance": 3379.5,
  "budget": {
    "target_amount": 7500.0,
    "spent_amount": 3120.5,
    "remaining_amount": 4379.5,
    "usage_percent": 41.61
  },
  "recent_transactions": [
    {
      "id": "uuid",
      "type": "expense",
      "amount": 120.5,
      "category": "food",
      "source": null,
      "transaction_date": "2026-07-06",
      "note": "Lunch"
    },
    {
      "id": "uuid",
      "type": "income",
      "amount": 2500.0,
      "category": null,
      "source": "scholarship",
      "transaction_date": "2026-07-01",
      "note": "Monthly scholarship"
    }
  ]
}
```

- **Notlar / validasyonlar:**
  - `total_income`, `total_expense`, `net_balance` ve butce tutarlari decimal/number olarak doner.
  - `recent_transactions`, secilen aydaki son 5 gelir ve gideri yeniden eskiye siralar.
  - `month` verilmezse mevcut ay kullanilir.

## Insights

### Kategori Bazli Harcama Ozeti

- **Endpoint adi:** Get spending by category
- **HTTP method:** `GET`
- **Path:** `/api/v1/insights/spending-by-category`
- **Amac:** Belirli ay icin giderleri kategori bazinda ozetler.
- **Request body taslagi:** Yok
- **Query parametreleri:**
  - `month`: Opsiyonel ISO 8601 yil-ay formati, ornek `2026-07`
- **Response body taslagi:**

```json
{
  "month": "2026-07",
  "total_expense": 3120.5,
  "categories": [
    {
      "category": "food",
      "total_amount": 980.5,
      "transaction_count": 12,
      "percent_of_total": 31.42
    },
    {
      "category": "transport",
      "total_amount": 420.0,
      "transaction_count": 8,
      "percent_of_total": 13.46
    }
  ]
}
```

- **Notlar / validasyonlar:**
  - `total_amount` ve `percent_of_total` decimal/number olarak doner.
  - Kategori listesi en yuksek harcamadan en dusuge siralanir. Harcama olmayan kategoriler listede yer almaz.
  - Veri yoksa `categories` bos liste doner.

### Aylik Gelir/Gider Trendi

- **Endpoint adi:** Get monthly cashflow trend
- **HTTP method:** `GET`
- **Path:** `/api/v1/insights/monthly-trend`
- **Amac:** Son aylara ait gelir, gider ve net bakiye trendini doner.
- **Request body taslagi:** Yok
- **Query parametreleri:**
  - `months`: Opsiyonel number. Varsayilan `6`, maksimum `12`.
- **Response body taslagi:**

```json
{
  "months": 6,
  "items": [
    {
      "month": "2026-02",
      "total_income": 6100.0,
      "total_expense": 3900.0,
      "net_balance": 2200.0
    },
    {
      "month": "2026-07",
      "total_income": 6500.0,
      "total_expense": 3120.5,
      "net_balance": 3379.5
    }
  ]
}
```

- **Notlar / validasyonlar:**
  - `months` pozitif integer olmalidir.
  - Para alanlari decimal/number olarak doner.
  - Icinde bulunulan ay dahil son `months` ay, eskiden yeniye siralanir. Kayit olmayan aylar `0` doner.

### Basit Spending Insight Ciktilari

- **Endpoint adi:** Get spending insights
- **HTTP method:** `GET`
- **Path:** `/api/v1/insights/spending`
- **Amac:** Kullaniciya harcama davranisi hakkinda basit, kural bazli icgoruler doner.
- **Request body taslagi:** Yok
- **Query parametreleri:**
  - `month`: Opsiyonel ISO 8601 yil-ay formati, ornek `2026-07`
- **Response body taslagi:**

```json
{
  "month": "2026-07",
  "insights": [
    {
      "type": "top_category",
      "severity": "info",
      "title": "Highest spending category",
      "message": "Food is 31% of your spending this month.",
      "category": "food",
      "amount": 980.5
    },
    {
      "type": "budget_warning",
      "severity": "warning",
      "title": "Budget is running low",
      "message": "You have used 75% of your monthly budget.",
      "category": null,
      "amount": 1875.0
    }
  ]
}
```

- **Notlar / validasyonlar:**
  - Insight'lar kural bazlidir (`backend/app/services/insight_rules.py`):
    - `budget_exceeded` (`danger`): harcama butceyi asti. `amount` asilan tutardir.
    - `budget_warning` (`warning`): butcenin en az %75'i kullanildi. `amount` kalan tutardir.
    - `spending_increase` (`warning`): harcama onceki ayin toplamindan en az %20 fazla. `amount` aradaki farktir.
    - `top_category` (`info`): en cok harcanan kategori. `amount` o kategorinin toplamidir.
  - `severity` degerleri `info`, `warning`, `success` veya `danger` olabilir.
  - Insight yoksa `insights` bos liste doner.
