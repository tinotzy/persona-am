import type { Metadata, Viewport } from "next";
import { AppFrame } from "@/components/layout/app-frame";
import { SettingsProvider } from "@/components/providers/settings-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { DataStoreProvider } from "@/components/providers/data-store-provider";
import { APP_NAME, DISCLAIMER, DEVELOPER, REPO_URL } from "@/lib/constants";

// Font self-host (di-bundle saat build — tanpa permintaan runtime ke Google).
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://persona-am.vercel.app",
  ),
  title: {
    default: `${APP_NAME} — Pencari Preset & Utilitas Alight Motion`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Persona AM: cari preset Alight Motion dari video TikTok, unduh video/audio, kelola riwayat dan favorit. Proyek independen oleh TinoXD.",
  applicationName: APP_NAME,
  authors: [{ name: DEVELOPER, url: REPO_URL }],
  keywords: ["Alight Motion", "preset", "TikTok", "Persona AM", "TinoXD", "editor"],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: `${APP_NAME} — Pencari Preset & Utilitas Alight Motion`,
    description:
      "Temukan link preset Alight Motion dari video TikTok, unduh video/audio, dan simpan riwayat pencarian — di satu tempat.",
    locale: "id_ID",
    url: "https://persona-am.vercel.app",
  },
  twitter: {
    card: "summary",
    title: APP_NAME,
    description: "Pencari preset & utilitas Alight Motion oleh TinoXD.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Skrip awal kecil: terapkan mode tenang sebelum paint pertama
 * agar pengguna yang mematikan animasi tidak melihat kilatan animasi.
 */
const earlyCalmScript = `(function(){try{var s=localStorage.getItem("personaam:v1:settings");if(s){var p=JSON.parse(s);if(p&&p.calm===true){document.documentElement.setAttribute("data-calm","1");}}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: earlyCalmScript }} />
      </head>
      <body className="antialiased">
        <SettingsProvider>
          <ToastProvider>
            <DataStoreProvider>
              <AppFrame>{children}</AppFrame>
            </DataStoreProvider>
          </ToastProvider>
        </SettingsProvider>
        <noscript>
          <div style={{ padding: "24px", textAlign: "center", color: "#a1a1aa" }}>
            {APP_NAME} membutuhkan JavaScript. {DISCLAIMER}
          </div>
        </noscript>
      </body>
    </html>
  );
}
