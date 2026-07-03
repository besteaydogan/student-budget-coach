# MVP Ekran Akışı

Student Budget Coach MVP mobil uygulamasında kullanıcı Login ekranından giriş yapar ve Dashboard'a yönlendirilir. Dashboard üzerinden gelir/gider ekleme, bütçe hedefini görme veya güncelleme ve temel içgörüleri inceleme ekranlarına geçiş yapılır.

```mermaid
flowchart TD
    Login[Login] --> Dashboard[Dashboard]
    Dashboard --> AddExpense[Add Expense]
    Dashboard --> AddIncome[Add Income]
    Dashboard --> Budget[Budget]
    Dashboard --> Insights[Insights]
    AddExpense --> Dashboard
    AddIncome --> Dashboard
    Budget --> Dashboard
    Insights --> Dashboard
```

| Ekran adı | Amaç | MVP içeriği | Kullanıcının yapabileceği ana aksiyon |
| --- | --- | --- | --- |
| Login | Kullanıcının uygulamaya giriş yapması | E-posta/şifre ile giriş alanı | Giriş yapmak |
| Dashboard | Bütçe durumunu hızlıca görmek | Aylık özet, gelir/gider toplamı, kalan bütçe | Özetleri incelemek ve ilgili ekrana gitmek |
| Add Expense | Gider kaydı eklemek | Tutar, kategori, tarih, açıklama alanları | Yeni gider kaydetmek |
| Add Income | Gelir kaydı eklemek | Tutar, kaynak, tarih, açıklama alanları | Yeni gelir kaydetmek |
| Budget | Aylık bütçe hedefini yönetmek | Bütçe hedefi ve kalan bütçe bilgisi | Aylık bütçe hedefi belirlemek |
| Insights | Basit harcama içgörüleri görmek | Kategori bazlı kısa özetler | Harcama dağılımını incelemek |

## MVP Dışında Bırakılanlar

- Banka entegrasyonu
- Gelişmiş AI önerileri
- Çoklu para birimi
- Abonelik takibi
- Detaylı raporlama

## UI Tasarım Kararları

Stitch AI tarafından üretilen `uiprototype/` ekranları yalnızca tasarım ve interaction referansı olarak kullanılacaktır. Bu kodlar doğrudan production `mobile/` koduna kopyalanmayacak; React Native / Expo tarafında ekranlar temiz, typed ve component-based bir yapı ile aşama aşama geliştirilecektir.

MVP kapsamında kullanılacak ekranlar:

- Login
- Dashboard
- Add Expense
- Add Income
- Budget
- Insights
- Profile

Component yaklaşımı:

- Ortak card yapıları: özet, bütçe, işlem ve profil blokları için rounded, hafif border/shadow içeren tekrar kullanılabilir kartlar.
- Primary/secondary button yapısı: ana aksiyonlarda yeşil primary buton, ikincil aksiyonlarda outline veya neutral surface buton.
- Form input yapısı: amount, date, note, email ve password alanlarında tutarlı label, rounded input, focus state ve gerektiğinde ikonlu alan kullanımı.
- Category chip/selectable card yapısı: gider kategorisi veya gelir kaynağı seçimlerinde ikonlu, seçilebilir chip/card düzeni.
- Transaction list item yapısı: ikon, başlık, tarih/açıklama ve tutar bilgisini tek satırda okunabilir veren liste elemanı.
- Budget progress bar yapısı: aylık limit ve kategori kullanımlarında oranı gösteren progress bar; aşım durumlarında error rengi.
- Bottom navigation yaklaşımı: Dashboard, Add, Budget, Insights ve Profile sekmelerini mobile-first alt navigasyonla sunan yapı.

Renk ve tasarım notları:

- Açık zemin ve light surface/card renkleri temel alınacaktır.
- Ana finance rengi yeşil palette olacak; `#006a3f` çevresi primary renk olarak referans alınacaktır.
- Metinlerde dark navy tona yakın yüksek kontrastlı renkler kullanılacaktır.
- Kartlar rounded köşeli, hafif border ve shadow ile sakin bir derinlik hissi verecektir.
- Spacing mobile-first ilerleyecek; ekran kenar boşlukları, section aralıkları ve stack boşlukları tutarlı tutulacaktır.
- İkon dili Material Symbols benzeri sade, anlaşılır ve finans/öğrenci bütçesi bağlamına uygun olacaktır.

Kapsam notu:

- `uiprototype/` sadece tasarım ve interaction referansı olarak bilinecektir.
- MVP dışı özellikler eklenmeyecektir: banka entegrasyonu, gelişmiş AI önerileri, çoklu para birimi, abonelik takibi ve detaylı raporlama.
