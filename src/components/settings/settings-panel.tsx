"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { Toggle, ConfirmDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/components/providers/settings-provider";
import { useDataStore } from "@/components/providers/data-store-provider";
import { useToast } from "@/components/providers/toast-provider";
import { useInstallPrompt } from "@/hooks/use-install-prompt";

/**
 * Panel pengaturan — dipakai di drawer dan halaman /settings.
 * Semua preferensi disimpan lokal di perangkat.
 */
export function SettingsPanel({ compact = false, withDataActions = true }: { compact?: boolean; withDataActions?: boolean }) {
  const { settings, updateSetting, resetSettings } = useSettings();
  const { clearHistory, clearLibrary, library, history } = useDataStore();
  const toast = useToast();
  const install = useInstallPrompt();

  const [confirmWipe, setConfirmWipe] = useState(false);
  const [confirmLibrary, setConfirmLibrary] = useState(false);

  return (
    <div className={compact ? "" : "panel panel-ticks p-5"}>
      {!compact && (
        <p className="mono mb-1 text-[11px] tracking-[0.16em] text-mute uppercase">Preferensi</p>
      )}

      <div className="divide-y divide-line">
        <Toggle
          checked={settings.saveHistory}
          onChange={(v) => updateSetting("saveHistory", v)}
          label="Simpan riwayat"
          description="Catat pencarian preset ke penyimpanan perangkat ini."
        />
        <Toggle
          checked={settings.limitHistory}
          onChange={(v) => updateSetting("limitHistory", v)}
          label="Batasi 20 riwayat"
          description="Entri non-favorit dipotong ke 20. Favorit tidak pernah terhapus."
        />
        <Toggle
          checked={settings.calm}
          onChange={(v) => updateSetting("calm", v)}
          label="Matikan animasi"
          description="Nonaktifkan transisi, skeleton shimmer, dan efek gerak."
        />
      </div>

      {withDataActions && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="mono mb-3 text-[11px] tracking-[0.16em] text-mute uppercase">Data lokal</p>
          <div className="mb-3 text-[12.5px] leading-relaxed text-dim">
            {history.length} entri riwayat · {library.length} preset di library
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="ghost"
              icon={<RefreshCw size={13} />}
              onClick={() => {
                resetSettings();
                toast.success("Pengaturan dikembalikan ke default.");
              }}
            >
              Reset pengaturan
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmWipe(true)} disabled={!history.length}>
              Hapus riwayat
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmLibrary(true)}
              disabled={!library.length}
            >
              Kosongkan library
            </Button>
          </div>
        </div>
      )}

      {install.available && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="mono mb-2 text-[11px] tracking-[0.16em] text-mute uppercase">Aplikasi</p>
          <p className="mb-3 text-[12.5px] leading-relaxed text-dim">
            Pasang Persona AM di layar utama perangkatmu untuk akses cepat.
          </p>
          <Button
            size="sm"
            variant="outline"
            icon={<Download size={13} />}
            onClick={install.prompt}
          >
            Pasang aplikasi
          </Button>
        </div>
      )}

      {!compact && (
        <p className="mt-5 border-t border-line pt-4 text-[12px] leading-relaxed text-mute">
          Semua data disimpan hanya di browser perangkat ini — tanpa akun, tanpa server simpan.
          Lihat{" "}
          <Link href="/guide" className="text-dim underline underline-offset-2 hover:text-ink">
            Panduan
          </Link>{" "}
          untuk detail.
        </p>
      )}

      <ConfirmDialog
        open={confirmWipe}
        title="Hapus semua riwayat?"
        description={`Seluruh ${history.length} entri riwayat pencarian akan dihapus dari perangkat ini. Tindakan tidak dapat dibatalkan.`}
        confirmLabel="Hapus semua"
        onConfirm={() => {
          setConfirmWipe(false);
          clearHistory();
        }}
        onCancel={() => setConfirmWipe(false)}
      />

      <ConfirmDialog
        open={confirmLibrary}
        title="Kosongkan preset library?"
        description={`Seluruh ${library.length} preset tersimpan akan dihapus dari perangkat ini. Tindakan tidak dapat dibatalkan.`}
        confirmLabel="Kosongkan"
        onConfirm={() => {
          setConfirmLibrary(false);
          clearLibrary();
        }}
        onCancel={() => setConfirmLibrary(false)}
      />
    </div>
  );
}
