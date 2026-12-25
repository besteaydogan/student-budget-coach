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

Aynı kontroller her PR'da GitHub Actions üzerinde de çalışır (`.github/workflows/ci.yml`).

## Notlar

- `GET /health` ve `GET /api/v1/health` health check endpointleridir.
- Supabase bağlantısı ve gerçek JWT doğrulama ilerleyen görevlerde eklenecektir.
