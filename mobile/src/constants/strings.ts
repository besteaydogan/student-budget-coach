/** Every text the user can see. Error details from the API stay in ApiError.body. */
export const strings = {
  brand: "BudgetWise",
  appName: "Student Budget Coach",
  common: {
    addExpense: "Gider Ekle",
    addIncome: "Gelir Ekle",
    back: "Geri",
    balance: "Bakiye",
    cancel: "Vazgeç",
    delete: "Sil",
    deleting: "Siliniyor...",
    expenses: "Gider",
    income: "Gelir",
    loading: "Yükleniyor...",
    pleaseWait: "Lütfen bekle...",
    save: "Kaydet",
    saving: "Kaydediliyor...",
    somethingWentWrong: "Bir şeyler ters gitti",
    tryAgain: "Tekrar dene"
  },
  tabs: {
    add: "Ekle",
    budget: "Bütçe",
    dashboard: "Özet",
    insights: "İçgörüler",
    profile: "Profil"
  },
  topBar: {
    home: "Ana sayfa",
    profile: "Profil"
  },
  categories: {
    bills: "Faturalar",
    education: "Eğitim",
    food: "Yemek",
    groceries: "Market",
    other: "Diğer",
    rent: "Kira",
    social: "Sosyal",
    transport: "Ulaşım"
  },
  incomeTypes: {
    allowance: "Harçlık",
    family_support: "Aile Desteği",
    freelance: "Serbest İş",
    other: "Diğer",
    part_time_job: "Yarı Zamanlı İş",
    scholarship: "Burs"
  },
  login: {
    emailForReset: "Şifreni sıfırlamak için önce e-posta adresini yaz.",
    emailLabel: "E-posta",
    emailPlaceholder: "sen@universite.edu.tr",
    emailRequired: "E-posta adresini yaz.",
    forgot: "Şifremi unuttum",
    hidePassword: "Şifreyi gizle",
    noAccount: "Hesabın yok mu?",
    passwordLabel: "Şifre",
    passwordRequired: "Şifreni yaz.",
    resetSent: "Bu e-postayla bir hesap varsa sıfırlama bağlantısı gönderildi.",
    sending: "Gönderiliyor...",
    sessionEnded: "Oturumun sona erdi. Lütfen yeniden giriş yap.",
    showPassword: "Şifreyi göster",
    signIn: "Giriş Yap",
    signingIn: "Giriş yapılıyor...",
    signUp: "Kayıt ol",
    subtitle: "Paranı daha akıllıca yönet.",
    title: "Giriş"
  },
  register: {
    checkEmail: "Hesabını onaylamak için e-postanı kontrol et, sonra giriş yap.",
    confirmLabel: "Şifre (tekrar)",
    confirmPlaceholder: "Şifreni tekrar yaz",
    create: "Hesap Oluştur",
    creating: "Hesap oluşturuluyor...",
    fullNameLabel: "Ad soyad",
    fullNamePlaceholder: "Ayşe Yılmaz",
    fullNameRequired: "Adını ve soyadını yaz.",
    haveAccount: "Zaten hesabın var mı?",
    passwordMismatch: "Şifreler aynı değil.",
    passwordPlaceholder: "Bir şifre belirle",
    signIn: "Giriş yap",
    subtitle: "Basit bir öğrenci bütçesiyle başla.",
    title: "Hesabını oluştur"
  },
  authErrors: {
    emailExists: "Bu e-postayla açılmış bir hesap zaten var.",
    emailInvalid: "Geçerli bir e-posta adresi yaz.",
    emailNotConfirmed: "Önce e-posta adresini onayla, sonra giriş yap.",
    notSetUp:
      "Giriş henüz ayarlanmadı. Supabase bilgilerini mobile/.env dosyasına ekle.",
    offline: "Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.",
    tooManyAttempts: "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.",
    tooManyEmails: "Çok fazla e-posta gönderildi. Biraz bekleyip tekrar dene.",
    unknown: "Bir şeyler ters gitti. Lütfen tekrar dene.",
    weakPassword:
      "Bu şifre yeterince güçlü değil. Daha uzun, harf ve rakam içeren bir şifre dene.",
    wrongCredentials: "E-posta veya şifre hatalı."
  },
  apiErrors: {
    checkFields: (fields: string) => `Şu alanları kontrol et: ${fields}.`,
    failed: (status: number) => `İstek tamamlanamadı (${status}). Lütfen tekrar dene.`,
    invalid: "Girilen bilgiler kabul edilmedi. Kontrol edip tekrar dene.",
    notFound: "Kayıt bulunamadı. Silinmiş olabilir.",
    offline: "Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.",
    server: "Sunucu isteği tamamlayamadı. Lütfen daha sonra tekrar dene.",
    timeout: "Sunucu çok geç yanıt verdi. Lütfen tekrar dene.",
    unexpected: "Sunucudan beklenmeyen bir yanıt geldi. Lütfen tekrar dene.",
    unauthorized: "Oturumun sona erdi. Lütfen yeniden giriş yap."
  },
  /** Names of the API's fields, used in validation messages. */
  apiFields: {
    amount: "Tutar",
    category: "Kategori",
    expense_date: "Tarih",
    full_name: "Ad soyad",
    income_date: "Tarih",
    month: "Ay",
    note: "Not",
    school_name: "Okul",
    source: "Gelir türü",
    target_amount: "Bütçe tutarı"
  } as Record<string, string>,
  amountErrors: {
    invalid: (label: string) => `${label} 1.234,50 gibi bir sayı olmalı.`,
    notPositive: (label: string) => `${label} 0'dan büyük olmalı.`,
    required: (label: string) => `${label} boş bırakılamaz.`,
    tooLarge: (label: string) => `${label} çok büyük.`
  },
  add: {
    expenseDescription: "Tutarı, kategorisi, tarihi ve notuyla kaydet.",
    incomeDescription: "Harçlık, burs, iş veya aile desteğini kaydet.",
    subtitle: "Ne kaydetmek istediğini seç."
  },
  form: {
    amount: "Tutar",
    category: "Kategori",
    categoryRequired: "Bir kategori seç.",
    date: "Tarih",
    dateValue: (date: string) => `Tarih, ${date}`,
    deleteMessage: "Bu işlem geri alınamaz.",
    editSubtitle: "Bilgileri düzelt veya kaydı sil.",
    note: "Not",
    saveChanges: "Değişiklikleri Kaydet"
  },
  expenseForm: {
    delete: "Gideri Sil",
    deleteTitle: "Bu gider silinsin mi?",
    edit: "Gideri Düzenle",
    notePlaceholder: "Ne için harcadın?",
    save: "Gideri Kaydet",
    saved: "Gider kaydedildi.",
    subtitle: "Bütçeni korumak için harcamalarını takip et."
  },
  incomeForm: {
    delete: "Geliri Sil",
    deleteTitle: "Bu gelir silinsin mi?",
    edit: "Geliri Düzenle",
    notePlaceholder: "Bir not ekle...",
    save: "Geliri Kaydet",
    saved: "Gelir kaydedildi.",
    subtitle: "Gelen parayı kaydet, planın güncel kalsın.",
    type: "Gelir Türü",
    typeRequired: "Bir gelir türü seç."
  },
  dashboard: {
    balance: "Bu ayın bakiyesi",
    budgetPrompt: "Bu ay ne kadar paran kaldığını görmek için bir bütçe belirle.",
    budgetTitle: "Aylık harcama sınırı",
    budgetUsage: (percent: string, target: string) =>
      `${target} bütçenin ${percent} kadarı kullanıldı`,
    categories: "Kategorilere göre harcama",
    emptyMessage: "Paranın nereye gittiğini görmek için ilk gider veya gelirini ekle.",
    emptyTitle: "Bu ay kayıt yok",
    greeting: (name: string) => `Merhaba, ${name}`,
    greetingNoName: "Merhaba",
    left: (amount: string) => `${amount} kaldı`,
    over: (amount: string) => `${amount} aşıldı`,
    recent: "Son işlemler",
    resets: (days: number) => `${days} gün sonra yenilenir`,
    seeAll: "Tümünü gör",
    setBudget: "Bütçe belirle",
    spent: (amount: string) => `${amount} harcandı`
  },
  budget: {
    amountLabel: "Bütçe tutarı",
    breakdownSubtitle: "Her kategorinin bu ayki harcamadaki payı.",
    breakdownTitle: "Harcama dağılımı",
    edit: "Aylık bütçeyi düzenle",
    emptyMessage: "Harcadıkça ne kadar kaldığını görmek için bir sınır belirle.",
    emptySpentMessage: (amount: string) =>
      `Şimdiye kadar ${amount} harcadın. Ne kadar kaldığını görmek için bir sınır belirle.`,
    emptyTitle: (month: string) => `${month} için bütçe yok`,
    formSubtitle: "Bu ay harcamak istediğin tutarı güncelle.",
    formTitle: "Aylık sınırı belirle",
    leftHint: (percent: string) => `Bütçenin ${percent} kadarı duruyor.`,
    monthly: "Aylık bütçe",
    noExpenses: "Bu ay kayıtlı gider yok.",
    overHint: (amount: string) => `Sınırını ${amount} aştın.`,
    overLabel: "Aşılan",
    perMonth: "/ ay",
    remainingLabel: "Kalan",
    saved: "Aylık bütçen güncellendi.",
    set: "Bütçe belirle",
    spentLabel: "Harcanan",
    subtitle: "Ayını planla, harcamaların kontrolden çıkmasın.",
    title: "Bütçe",
    update: "Bütçeyi Güncelle",
    updating: "Güncelleniyor...",
    used: "Kullanılan bütçe"
  },
  insights: {
    categories: "Kategorilere göre harcama",
    emptyMessage: "Birkaç gider ve gelir kaydet, harcama alışkanlıkların burada görünsün.",
    emptyTitle: "Henüz yeterli veri yok",
    noExpenses: "Bu ay kayıtlı gider yok.",
    noRecommendations: "Bu ay için şimdilik bir öneri yok.",
    recommendations: "Koçun önerileri",
    severity: {
      danger: "Önemli",
      info: "İpucu",
      success: "İyi",
      warning: "Dikkat"
    },
    subtitle: "Bu ay paran sana ne anlatıyor?",
    title: "Harcama içgörüleri",
    totalSpent: (count: number) => `Toplam harcama · ${count} gider`,
    trend: "Aylara göre gelir ve gider",
    viewBudget: "Bütçeyi gör"
  },
  chart: {
    monthLabel: (month: string, income: string, expense: string) =>
      `${month}: gelir ${income}, gider ${expense}`,
    net: "Net",
    shareLabel: (percent: string) => `Harcamanın ${percent} kadarı`
  },
  months: {
    next: "Sonraki ay",
    previous: "Önceki ay"
  },
  transactions: {
    all: "Tümü",
    emptyMessage: "Bu ay için eklediğin gider ve gelirler burada görünür.",
    emptyTitle: "Bu ay işlem yok",
    expenseTotal: (amount: string) => `Gider ${amount}`,
    incomeTotal: (amount: string) => `Gelir ${amount}`,
    noMatchMessage: "Bu ayda seçtiğin filtreye uyan kayıt yok.",
    noMatchTitle: "Eşleşen işlem yok",
    showAll: "Tümünü göster",
    title: "İşlemler"
  },
  profile: {
    budgetNotSet: "Belirlenmedi",
    budgetSettings: "Bütçe Ayarları",
    edit: "Profili düzenle",
    fullName: "Ad soyad",
    fullNameRequired: "Ad soyad boş bırakılamaz.",
    monthlyBudget: "Aylık Bütçe",
    noSchool: "Okul eklenmedi",
    school: "Okul",
    schoolPlaceholder: "İsteğe bağlı",
    signingOut: "Çıkış yapılıyor...",
    signOut: "Çıkış Yap",
    spent: (amount: string) => `${amount} harcandı`
  }
};
