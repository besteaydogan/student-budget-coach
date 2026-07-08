# Student Budget Coach

Student Budget Coach, öğrencilerin gelir ve giderlerini daha kolay takip etmelerine yardımcı olacak bir bütçe yönetimi uygulamasıdır. MVP kapsamında temel kayıt, takip ve özetleme akışları hazırlanacaktır. Sprint ve görev takibi Notion üzerinden yapılacaktır.

## MVP Kapsamı

- Gelir/gider kaydı
- Kategori bazlı harcama takibi
- Aylık bütçe hedefi
- Basit özet ekranı

## Klasör Yapısı

```text
student-budget-coach/
├── README.md
├── mobile/
│   └── README.md
├── backend/
│   └── README.md
└── docs/
    ├── project-overview.md
    └── ui-workflow.md
```

## Kullanılacak Teknolojiler

- Mobile: React Native / Expo
- Backend: FastAPI
- Database/Auth: Supabase

## Package Manager

Mobile/frontend bağımlılık yönetiminde `pnpm` kullanılacaktır. `npm install` veya `yarn` yerine `pnpm install` tercih edilecek; takım içinde lockfile tutarlılığı için tek package manager standardı korunacaktır.

## Development Setup

```bash
cd mobile
pnpm install
pnpm start

cd ../backend
python -m venv .venv
pip install -r requirements.txt
```

Detaylar için `mobile/README.md` ve `backend/README.md` dosyalarına bakın.

UI tasarım doğruluğu ve prototip referanslarıyla çalışma notları için `docs/ui-workflow.md` dosyasına bakın.
