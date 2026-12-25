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

Giriş yapabilmek için `.env.example` dosyasını `.env` olarak kopyalayıp Supabase adresini ve anon anahtarını yaz, sonra Expo'yu yeniden başlat. `service_role` anahtarı bu dosyaya konmaz.

## Test sürümü (EAS Build)

Profiller `eas.json` içindedir: `development` geliştirme istemcisini, `preview` telefona kurulabilen APK'yı üretir.

İlk kurulumda bir kez, Expo hesabıyla:

```bash
npx eas-cli login
npx eas-cli init
```

Uygulamanın adresleri `.env` dosyasından değil, Expo panelindeki `preview` ortamından gelir. Oraya `EXPO_PUBLIC_API_BASE_URL` (yayındaki API, sonu `/api/v1`), `EXPO_PUBLIC_SUPABASE_URL` ve `EXPO_PUBLIC_SUPABASE_ANON_KEY` yazılır. `service_role` anahtarı oraya da konmaz.

```bash
npx eas-cli build --profile preview --platform android
```
