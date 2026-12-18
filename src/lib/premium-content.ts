/**
 * Konten halaman AM Premium — dipakai bersama oleh server page
 * dan komponen klien dialog aktivasi.
 */

export const STEPS = [
  "Pasang Alight Motion resmi dari Play Store (Android) atau App Store (iOS).",
  "Buka aplikasi dan masuk ke akun yang kamu gunakan untuk pembelian.",
  "Buka menu membership / premium di dalam aplikasi.",
  "Pilih paket, periksa harga dan masa berlaku, lalu bayar lewat toko aplikasi resmi.",
];

export const RESTORE = [
  "Pastikan kamu masuk dengan akun toko aplikasi yang sama seperti saat membeli.",
  "Perbarui Alight Motion ke versi terbaru dari toko aplikasi.",
  "Buka menu membership, lalu pilih opsi “Restore Purchase” / “Pulihkan Pembelian”.",
  "Restart aplikasi bila statusnya belum berubah, lalu coba pulihkan sekali lagi.",
];

export const TROUBLESHOOT = [
  "Pembelian belum muncul: tunggu beberapa menit, pastikan koneksi stabil, lalu restore.",
  "Salah akun: periksa akun Google/Apple aktif di perangkat — pembelian terikat akun.",
  "Aplikasi lama: perbarui ke versi terbaru sebelum melakukan restore.",
  "Masalah berlanjut: hubungi dukungan resmi lewat halaman listing aplikasi di toko aplikasi.",
];

export const FAQ = [
  {
    q: "Apakah Persona AM bisa mengaktifkan Premium untukku?",
    a: "Tidak. Persona AM tidak menawarkan aktivasi otomatis, tidak meminta email, password, maupun magic link login. Aktivitas premium hanya dilakukan resmi di dalam aplikasi Alight Motion melalui toko aplikasi.",
  },
  {
    q: "Mengapa dulu ada fitur email & magic link?",
    a: "Versi lama alat komunitas mengirim magic link login ke layanan pihak ketiga. Alur itu berisiko tinggi (magic link = akses akun) dan sengaja TIDAK dibawa ke Persona AM. Jangan pernah memberikan magic link login ke siapa pun.",
  },
  {
    q: "Berapa harga langganan Premium?",
    a: "Harga dan masa berlaku ditentukan oleh toko aplikasi dan dapat berbeda per wilayah. Cek langsung di menu membership dalam aplikasi Alight Motion untuk harga terkini.",
  },
  {
    q: "Apakah aman membeli lewat pihak ketiga?",
    a: "Jangan. Pembelian hanya aman melalui mekanisme in-app purchase resmi di Play Store/App Store. Hindari penjual “premium murah” yang meminta akun atau magic link kamu.",
  },
  {
    q: "Bagaimana jika saya kehilangan akses premium?",
    a: "Masuk dengan akun pembelian yang sama, perbarui aplikasi, lalu gunakan Restore Purchase. Bila tetap gagal, hubungi dukungan resmi Alight Motion dari halaman aplikasi di toko aplikasi.",
  },
  {
    q: "Apakah Persona AM resmi berafiliasi dengan Alight Motion?",
    a: "Tidak. Persona AM adalah proyek independen oleh TinoXD dan tidak berafiliasi dengan Alight Creative (Alight Motion) maupun TikTok.",
  },
];
