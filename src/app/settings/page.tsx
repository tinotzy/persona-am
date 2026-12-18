import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/logo";
import { SettingsPanel } from "@/components/settings/settings-panel";

export const metadata: Metadata = {
  title: "Pengaturan",
  description: "Preferensi animasi, riwayat, penyimpanan lokal, dan instalasi aplikasi Persona AM.",
};

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="pengaturan"
        title="Pengaturan"
        description="Semua preferensi tersimpan di perangkat ini dan langsung berlaku."
      />
      <SettingsPanel />
    </div>
  );
}
