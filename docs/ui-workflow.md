# UI Workflow

Bu proje icin UI referanslari `uiprototype/` klasorundeki ekranlardan takip edilir. Mobile ekranlar WebView tabanli kopyalar yerine React Native / Expo componentleriyle uygulanmalidir.

UI fidelity gerektiren gorevlerde, tasarim referanslarini hazirlamak icin once su komut calistirilir:

```bash
uipro init --ai antigravity
```

Bu komut bir runtime dependency degildir ve uygulamayi calistirmak icin gerekli degildir. Sadece tasarim/prototip hizalama gorevlerinde kullanilan gelistirme aracidir.

Mobile UI kontrolunde onerilen temel dogrulamalar:

```bash
cd mobile
pnpm typecheck
pnpm expo config --type public
```

Mumkunse Expo web veya simulator ile kucuk ve normal mobil genisliklerde yatay tasma, scroll davranisi, spacing ve safe area kontrol edilmelidir.
