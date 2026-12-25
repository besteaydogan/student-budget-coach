# Mobile

Bu klasör React Native / Expo mobil uygulamasını içerir.

## Çalıştırma

```bash
pnpm install
pnpm start
```

## Kontrol

```bash
pnpm typecheck
pnpm test
```

## Veri kuralları

- Ekranlar veriyi TanStack Query ile çeker; anahtarlar `src/services/queryClient.ts` içindeki `queryKeys` listesinden gelir.
- Başarılı her kayıttan sonra `refreshAfterSave(queryClient, "expense")` çağrılır. Hangi kaydın hangi veriyi yenilediği aynı dosyadadır.
- Tutar okuma ve yazma `src/utils/money.ts`, yerel gün ve ay `src/utils/date.ts` üzerinden yapılır. `toISOString()` ile gün hesaplanmaz.
- Yükleniyor, hata ve boş durumlar için `src/components/StateViews.tsx` kullanılır.

Supabase Auth ve FastAPI bağlantısı ilerleyen görevlerde eklenecek.
