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

## Test

Python 3.13 kullanılır.

```bash
pip install -r requirements-dev.txt
ruff check .
ruff format --check .
pytest
```

Veritabanı testleri `TEST_DATABASE_URL` tanımlı değilse atlanır. Docker ile çalıştırmak için:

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
- Uçlar henüz örnek veri döndürür, veritabanı bağlantısı sonraki görevlerde eklenecektir.
