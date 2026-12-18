# Persona AM

**Utilitas Alight Motion — pencari preset, downloader, riwayat & favorit.**
Proyek independen oleh **[TinoXD](https://github.com/tinotzy)** · v1.0.0

> Persona AM adalah proyek independen dan **tidak berafiliasi** dengan Alight Motion (Alight Creative) maupun TikTok.

---

## Fitur

| Fitur | Rute | Keterangan |
| --- | --- | --- |
| **AM Premium** | `/premium` | **Alur aktivasi lengkap**: input email Gmail → tombol **Aktivasi** (Tempel/Hapus, cooldown 30 dtk) → panel magic link → tombol **Aktivasi** (verifikasi) → status **Premium aktif hanya bila respons server mengonfirmasi**. Plus panduan langganan resmi, restore, troubleshooting, FAQ. Tanpa password. |
| **AM Finder** | `/finder` | Cari link preset Alight Motion dari URL TikTok (validasi ketat, status layanan jujur, kartu preset dengan Buka/Salin/Bagikan/Simpan). |
| **Downloader** | `/downloader` | Info video TikTok + pratinjau + unduh MP4/MP3 lewat proxy server dengan allowlist host. |
| **Activity** | `/activity` | Riwayat pencarian: cari, filter favorit, hapus satu/semua (dengan konfirmasi), waktu & link tersimpan. |
| **Favorites** | `/favorites` | Preset berbintang + riwayat favorit dalam satu halaman. |
| **Preset Library** | `/library` | Kumpulan preset tersimpan dari hasil pencarian. |
| **Panduan** | `/guide` | Panduan penggunaan 6 langkah + catatan privasi. |
| **Pengaturan** | `/settings` | Simpan riwayat, batasi 20 riwayat (favorit bebas), matikan animasi, reset data. Juga tersedia di drawer menu. |
| **Developer** | `/developer` | Profil developer, fitur, info versi, kredit & disclaimer. |

Fitur pendukung: PWA (dapat di-install di Android), toast notifikasi, bottom navigation (mobile) + sidebar (desktop), drawer menu, skeleton loading, empty state, error recovery (coba lagi), animasi halus dengan dukungan `prefers-reduced-motion` + tombol matikan animasi.

## Stack

- **Next.js 15 (App Router)** + **React 19** + **TypeScript strict**
- **Tailwind CSS v4** (design token di `src/app/globals.css`)
- Font self-host: Inter, Space Grotesk, JetBrains Mono (di-bundle dari `@fontsource-variable`, tanpa request runtime ke Google)
- Ikon: `lucide-react` (SVG, tree-shaken) — tanpa emoji sebagai ikon
- Animasi: CSS transitions/keyframes murni (ringan untuk HP kelas menengah)
- Storage: `localStorage` per perangkat (tanpa login, tanpa backend simpan)

## Menjalankan lokal

```bash
git clone https://github.com/tinotzy/persona-am.git
cd persona-am
npm install
npm run dev        # http://localhost:3000
```

Perintah lain:

```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript strict check
npm run build       # production build
npm run start       # jalankan hasil build
npm run icons       # generate ulang ikon PWA (butuh sharp)
```

## Arsitektur

```
src/
├── app/                  # Rute App Router + API routes
│   ├── premium|finder|downloader|activity|favorites|library|guide|settings|developer
│   ├── api/
│   │   ├── finder/       # GET ?url= → info video + link preset (server-side)
│   │   ├── video/        # GET ?url= → info video TikTok
│   │   └── download/     # GET ?url=&type=[video|audio][&meta=1] → proxy unduhan
│   ├── layout.tsx        # Metadata, font, provider, skrip anti-flashing mode tenang
│   ├── manifest.ts       # PWA manifest
│   └── opengraph-image.tsx
├── components/           # ui/ · layout/ · finder/ · activity/ · library/ · downloader/ · settings/ · providers/
├── hooks/                # use-ui (reveal, media query, debounce), use-install-prompt
├── lib/
│   ├── api/              # Adapter upstream (tikwm, nexadev) + fetch aman + rate limit
│   ├── validation.ts     # Validasi TikTok/preset/download (allowlist host, anti-SSRF)
│   ├── storage.ts        # Baca/tulis localStorage tahan data rusak
│   ├── store-logic.ts    # Logika riwayat/library murni (uji mudah)
│   └── constants.ts · format.ts
└── types/                # Tipe bersama
```

## API & layanan upstream

Semua permintaan keluar diproses **server-side** lewat API route Persona AM — browser tidak pernah memanggil layanan pihak ketiga secara langsung.

| Endpoint | Fungsi | Sumber | Status audit (2026-12) |
| --- | --- | --- | --- |
| `GET /api/finder?url=` | Cari preset + info video | `www.tikwm.com/api` + `api.nexadev.my.id/api/ampreset` | **tikwm: teruji hidup** (respons nyata diverifikasi). **nexadev ampreset: tidak pasti** — adapter menampilkan status jujur (`aktif`/`tidak tersedia`/`timeout`/`gagal`), tidak pernah mengarang hasil. |
| `GET /api/video?url=` | Info video untuk downloader | `www.tikwm.com/api` | Teruji hidup. |
| `GET /api/download?url=&type=&meta=1` | Proxy unduhan (stream + `Content-Disposition`) | Host media allowlist: `tikwm.com`, `tiktokcdn*.com` | Validasi tiap hop redirect, maks 200 MB, rate limit. |
| `POST /api/premium/send` | Kirim permintaan magic link aktivasi | `api.qsr.web.id/alight/send` | **Teruji hidup** (audit 2026-12-18: `200 {"status":true,"message":"Magic link berhasil dikirim ke email!"}`). Server-side penuh: apikey tidak pernah ke frontend, email tidak dicatat ke log. |
| `POST /api/premium/verify` | Proses magic link → hasil aktivasi | `api.qsr.web.id/alight/verify` | **Teruji hidup** (link palsu → `400 {"status":false,"error":"Gagal mengekstrak oobCode."}` — error jujur). Klaim "Premium aktif" **hanya** dari respons `status:true` server verifikasi. |

Respons finder selalu menyertakan blok `sources` yang menjelaskan status tiap layanan — bila layanan mati, pengguna melihat keterangan apa adanya.

### Endpoint dari file referensi yang TIDAK digunakan

| Endpoint | Alasan |
| --- | --- |
| `api.allorigins.win/raw` | Proxy umum; tidak dapat diverifikasi (tidak merespons) dan tidak dijadikan fondasi. Dihapus total. |

## Keamanan

- Validasi URL TikTok: hanya `http(s)`, host wajib `*.tiktok.com` (anchor regex — menolak `tiktok.com.evil.io`), tanpa kredensial/port asing.
- Validasi link preset: hanya `https` ke `alight.link`, `alightcreative.com`, `drive.google.com` — diperiksa ulang sebelum ditampilkan.
- Anti-SSRF pada proxy unduhan: allowlist suffix host ketat, `redirect: "manual"` + validasi tiap hop, batas ukuran, timeout.
- Rate limiter in-memory per IP (best-effort per instance serverless) + header `Retry-After`.
- Header keamanan: CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` — tanpa `X-Powered-By`.
- Semua request API dari klien hanya ke origin yang sama (`connect-src 'self'`).
- Tidak ada penyimpanan password atau token autentikasi. Magic link hanya diteruskan sekali-jalan lewat HTTPS ke layanan aktivasi dan **tidak pernah dicatat ke log**; API key layanan hanya ada di server.
- Data riwayat/favorit/library hanya di `localStorage` perangkat; data rusak dibersihkan otomatis tanpa menghentikan aplikasi.

## Konfigurasi environment

Tidak ada variabel wajib — aplikasi langsung jalan. Opsional:

| Variabel | Default | Fungsi |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://persona-am.vercel.app` | Base URL untuk metadata Open Graph. |
| `UPSTREAM_TIMEOUT_MS` | `12000` | Timeout panggilan upstream (3000–30000). |
| `RATE_LIMIT_PER_MIN` | `15` | Batas request API per IP per menit (1–120). |
| `QSR_API_KEY` | `qsr` | API key layanan aktivasi qsr — **hanya di server** (tidak pernah dikirim ke frontend). |

Tidak ada secret yang di-commit. Gunakan `.env.local` bila menambah variabel di masa depan.

## Deploy ke Vercel

1. Impor repository `tinotzy/persona-am` di [vercel.com/new](https://vercel.com/new).
2. Framework preset: **Next.js** (deteksi otomatis) — tanpa konfigurasi tambahan.
3. (Opsional) isi Environment Variables dari tabel di atas.
4. **Deploy.** Build kompatibel dengan Vercel (Node 20+).

### Smoke test live

Workflow `.github/workflows/smoke.yml` (`smoke-live`) menguji endpoint produksi secara berkala:

- Menjalankan `curl` ke `https://persona-am.vercel.app` (redirect `/`, validasi input, `/api/video`, `/api/download` meta + stream byte-nyata, header keamanan, semua halaman).
- Hasil terakhir selalu di-commit ke [`results/smoke-latest.txt`](results/smoke-latest.txt).
- Cara menjalankan ulang: ubah/ sentuh `results/smoke-latest.txt` lalu push ke branch ini (atau jalankan via **Actions → smoke-live → Run workflow** setelah merge ke `main`).

## PWA

- Manifest: `/manifest.webmanifest` (display `standalone`, tema `#0a0a0b`).
- Ikon 192/512 + maskable + apple-touch-icon.
- Service worker (`public/sw.js`): aset statis → cache-first; navigasi → network-first dengan fallback `/offline`; `/api/*` tidak pernah di-cache.
- Tombol **Pasang aplikasi** muncul otomatis di Pengaturan bila peramban menawarkan instalasi.

## Catatan & keterbatasan

- Pencarian preset bergantung pada layanan pihak ketiga yang dapat berubah/besi sewaktu-waktu; statusnya ditampilkan apa adanya, tanpa data simulasi.
- Jika `nexadev /api/ampreset` tidak tersedia, finder tetap bekerja memindai caption video via tikwm dan menampilkan status layanan preset sebagai `tidak tersedia`.
- Unduhan konten hanya untuk materi yang kamu miliki izinnya — hormati hak cipta pembuat & ketentuan platform.
- Rate limit bersifat best-effort per instance serverless (tanpa penyimpanan bersama).

## Lisensi & kredit

- Kode & desain © TinoXD (Persona AM).
- Font: Inter, Space Grotesk, JetBrains Mono (SIL Open Font License).
- Alight Motion adalah merek dagang Alight Creative; TikTok adalah milik ByteDance.
