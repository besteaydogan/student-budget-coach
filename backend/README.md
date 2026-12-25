# Backend

Bu klasör FastAPI backend servislerini içerir.

## Kurulum

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Windows dışı sistemlerde virtualenv aktivasyonu:

```bash
source .venv/bin/activate
```

## Veritabanı

`.env` içindeki `DATABASE_URL`, Supabase panelindeki bağlantı adresidir (Connect → Transaction pooler). Boşsa veritabanı isteyen uçlar 503 döner.

ORM yerine doğrudan `psycopg` kullanılıyor: sorgu sayısı az, çoğu da toplama işlemi. Şema zaten `supabase/migrations/` altında SQL olarak duruyor, ORM modelleri aynı bilgiyi ikinci kez yazmak olurdu.

Uçlar bağlantıyı `UserDb` ile alır (`app/core/database.py`):

- Her istek tek transaction'dır. Hata olursa bütün değişiklikler geri alınır.
- Sorgular `authenticated` rolüyle ve kullanıcının kimliğiyle çalışır, yani RLS devrededir.
- Yine de her sorguya `user_id` filtresi yazılır. RLS ikinci güvenlik katmanıdır.

## Test

Python 3.13 kullanılır.

```bash
pip install -r requirements-dev.txt
ruff check .
ruff format --check .
pytest
```

Testlerin çoğu gerçek bir Postgres ister; `TEST_DATABASE_URL` tanımlı değilse atlanırlar. Docker ile çalıştırmak için:

```bash
docker run -d --rm --name sbc-test-db -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:54329:5432 postgres:17-alpine
export TEST_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54329/postgres
pytest
```

PowerShell'de ikinci satır: `$env:TEST_DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:54329/postgres"`

Testler geçici bir veritabanı açar, bitince siler. Supabase'e bağlanmaz.

Aynı kontroller her PR'da GitHub Actions üzerinde de çalışır (`.github/workflows/ci.yml`).

## Notlar

- `GET /health` ve `GET /api/v1/health` health check endpointleridir.
- Diğer bütün uçlar `Authorization: Bearer <Supabase access token>` ister, yoksa 401 döner. Bunun için `.env` içinde `SUPABASE_URL` tanımlı olmalıdır.
- Gelir ve gider uçları veritabanına bağlıdır. Profil, bütçe, dashboard ve içgörü uçları henüz örnek veri döndürür.
