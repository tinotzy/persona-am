"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertTriangle, Check, Clipboard, Eraser, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Alur AM PREMIUM (mengikuti file referensi):
 *  1. Input email Gmail + Tempel/Hapus + tombol "Aktivasi" (cooldown 30 dtk)
 *  2. Panel magic link + Tempel/Hapus + tombol "Aktivasi" (proses verifikasi)
 *  3. Status verifikasi: hanya "Premium aktif" bila respons server mengonfirmasi
 *
 * Request lewat API server (/api/premium/send, /api/premium/verify) —
 * apikey tidak pernah menyentuh frontend; email/link tidak dicatat ke log.
 */

type Step = 1 | 2 | 3;
type StatusKind = "wait" | "ok" | "warn" | "err";

interface Status {
  kind: StatusKind;
  label: string;
  message?: string | null;
}

const EMAIL_RE = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$/;
const COOLDOWN_SEC = 30;
const CLIENT_TIMEOUT_MS = 45_000;

function validateEmailClient(email: string): string | null {
  if (!email || email.includes("..") || !EMAIL_RE.test(email)) {
    return "Format email tidak valid. Contoh yang benar: nama@gmail.com";
  }
  if (!/@gmail\.com$/i.test(email)) {
    return "Gunakan email Gmail (@gmail.com).";
  }
  return null;
}

async function postJson(path: string, payload: unknown): Promise<Response> {
  return fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    cache: "no-store",
  });
}

export function ActivationFlow() {
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState("");
  const [link, setLink] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const emailRef = useRef<HTMLInputElement | null>(null);
  const linkRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  async function pasteInto(field: "email" | "link") {
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (text) {
        if (field === "email") setEmail(text);
        else setLink(text);
      }
    } catch {
      (field === "email" ? emailRef : linkRef).current?.focus();
    }
  }

  function resetAll() {
    setStep(1);
    setEmail("");
    setLink("");
    setNote("");
    setStatus(null);
    setCooldown(0);
    requestAnimationFrame(() => emailRef.current?.focus());
  }

  async function onSend(ev: FormEvent) {
    ev.preventDefault();
    if (sending || cooldown > 0) return;
    const value = email.trim();
    const invalid = validateEmailClient(value);
    if (invalid) {
      setStatus({ kind: "err", label: "Email tidak valid", message: invalid });
      return;
    }

    setSending(true);
    setStatus({ kind: "wait", label: "Mengirim" });
    try {
      const res = await postJson("/api/premium/send", { email: value });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; outcome?: "ok" | "unknown" | "fail"; message?: string | null; error?: { message?: string } }
        | null;

      if (!res.ok) {
        setStatus({
          kind: "err",
          label: "Gagal mengirim",
          message: data?.error?.message ?? `Server membalas dengan kode ${res.status}.`,
        });
        return;
      }

      const outcome = data?.outcome;
      if (outcome === "ok") {
        setNote(
          `Permintaan terkirim ke ${value}. Ambil magic link di Gmail kamu, cari pesan masuk terbaru, lalu tekan link "Sign In To Alight Creative", kemudian salin URL dan tempel link di kolom bawah.`,
        );
        setStatus({ kind: "ok", label: "Terkirim", message: data?.message ?? null });
        setStep(2);
        setCooldown(COOLDOWN_SEC);
        requestAnimationFrame(() => linkRef.current?.focus());
      } else if (outcome === "fail") {
        setStatus({
          kind: "err",
          label: "Gagal mengirim",
          message: data?.message ?? `Server membalas dengan kode ${res.status}.`,
        });
      } else {
        setNote(
          `Server merespons tetapi tidak mengonfirmasi pengiriman ke ${value}. Cek Gmail kamu untuk magic link, lalu tempel di kolom di bawah.`,
        );
        setStatus({ kind: "warn", label: "Belum terkonfirmasi", message: data?.message ?? null });
        setStep(2);
        setCooldown(COOLDOWN_SEC);
        requestAnimationFrame(() => linkRef.current?.focus());
      }
    } catch (err) {
      const timedOut = err instanceof DOMException && (err.name === "TimeoutError" || err.name === "AbortError");
      setStatus({
        kind: "err",
        label: "Gagal mengirim",
        message: timedOut
          ? "Server tidak merespons dalam waktu normal. Coba lagi."
          : "Request gagal. Periksa koneksi lalu coba lagi.",
      });
    } finally {
      setSending(false);
    }
  }

  async function onVerify(ev: FormEvent) {
    ev.preventDefault();
    if (verifying) return;
    const value = link.trim();
    let valid = false;
    try {
      valid = new URL(value).protocol === "https:";
    } catch {
      valid = false;
    }
    if (!valid) {
      setStatus({
        kind: "err",
        label: "Magic link tidak valid",
        message: "Tempel link lengkap dari email, diawali https://",
      });
      return;
    }

    setVerifying(true);
    setStatus({ kind: "wait", label: "Memproses" });
    try {
      const res = await postJson("/api/premium/verify", { email: email.trim(), link: value });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; outcome?: "ok" | "unknown" | "fail"; message?: string | null; error?: { message?: string } }
        | null;

      if (!res.ok) {
        setStatus({
          kind: "err",
          label: "Gagal",
          message: data?.error?.message ?? `Server membalas dengan kode ${res.status}. Periksa magic link-nya.`,
        });
        return;
      }

      const outcome = data?.outcome;
      if (outcome === "ok") {
        setStep(3);
        setStatus(null);
      } else if (outcome === "fail") {
        setStatus({
          kind: "err",
          label: "Gagal",
          message: data?.message ?? `Server membalas dengan kode ${res.status}. Periksa magic link-nya.`,
        });
      } else {
        setStatus({
          kind: "warn",
          label: "Belum terkonfirmasi",
          message:
            "Server tidak menyatakan premium aktif, jadi statusnya belum bisa dipastikan." +
            (data?.message ? ` Pesan server: ${data.message}` : ""),
        });
      }
    } catch (err) {
      const timedOut = err instanceof DOMException && (err.name === "TimeoutError" || err.name === "AbortError");
      setStatus({
        kind: "err",
        label: "Gagal",
        message: timedOut
          ? "Server tidak merespons dalam waktu normal. Coba lagi."
          : "Request gagal. Periksa koneksi lalu coba lagi.",
      });
    } finally {
      setVerifying(false);
    }
  }

  const sendDisabled = sending || cooldown > 0;

  return (
    <div id="panel-activation" className="grid gap-4 scroll-mt-20">
      {/* Panel 1 — email */}
      <section className="panel panel-ticks reveal p-5 sm:p-6" style={{ ["--i" as string]: 0 }}>
        <p className="mono mb-4 text-[11px] tracking-[0.16em] text-mute uppercase">
          email alight motion
        </p>
        {step === 1 ? (
          <form onSubmit={onSend} noValidate className="space-y-3">
            <input
              ref={emailRef}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              aria-label="Email"
              className="input"
              disabled={sending}
            />
            <div className="flex gap-2.5">
              <Button type="button" variant="outline" onClick={() => pasteInto("email")}>
                <Clipboard size={14} aria-hidden />
                <span>Tempel</span>
              </Button>
              <Button type="button" variant="ghost" onClick={() => setEmail("")}>
                <Eraser size={14} aria-hidden />
                <span>Hapus</span>
              </Button>
            </div>
            <Button type="submit" variant="accent" block loading={sending} disabled={sendDisabled}>
              {cooldown > 0 ? `Tunggu ${cooldown} dtk` : sending ? "Mengirim…" : "Aktivasi"}
            </Button>
          </form>
        ) : (
          <p className="text-[13.5px] leading-relaxed text-dim">
            Email terpakai: <b className="text-ink">{email}</b>
          </p>
        )}
      </section>

      {/* Panel 2 — magic link */}
      {step >= 2 && (
        <section className="panel panel-ticks reveal p-5 sm:p-6" style={{ ["--i" as string]: 1 }}>
          <p className="mono mb-3 text-[11px] tracking-[0.16em] text-mute uppercase">
            magic link dari gmail
          </p>
          {note && (
            <p className="mb-3.5 border-l-2 border-accent/50 pl-3 text-[12.5px] leading-relaxed text-dim">
              {note}
            </p>
          )}
          {step === 2 ? (
            <form onSubmit={onVerify} noValidate className="space-y-3">
              <input
                ref={linkRef}
                type="url"
                inputMode="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
                autoComplete="off"
                spellCheck={false}
                aria-label="Magic link"
                className="input"
                disabled={verifying}
              />
              <div className="flex gap-2.5">
                <Button type="button" variant="outline" onClick={() => pasteInto("link")}>
                  <Clipboard size={14} aria-hidden />
                  <span>Tempel</span>
                </Button>
                <Button type="button" variant="ghost" onClick={() => setLink("")}>
                  <Eraser size={14} aria-hidden />
                  <span>Hapus</span>
                </Button>
              </div>
              <Button type="submit" variant="accent" block loading={verifying}>
                {verifying ? "Memproses…" : "Aktivasi"}
              </Button>
            </form>
          ) : (
            <p className="text-[13.5px] leading-relaxed text-dim">
              Magic link sudah diproses untuk <b className="text-ink">{email}</b>.
            </p>
          )}
        </section>
      )}

      {/* Status — aria-live untuk feedback hasil aktivasi */}
      <div
        aria-live="polite"
        className="panel flex flex-col gap-3 border-line-strong p-5 reveal"
        style={{ ["--i" as string]: 2 }}
      >
        {step === 3 ? (
          <>
            <p className="flex items-center gap-2.5 text-[14px] font-bold text-ok">
              <span className="flex h-7 w-7 items-center justify-center rounded-sm border border-ok/40 bg-ok/10">
                <Check size={15} aria-hidden />
              </span>
              Premium aktif
            </p>
            <p className="text-[13px] text-dim">
              Email: <b className="text-ink">{email}</b>
            </p>
            <div>
              <Button type="button" variant="outline" onClick={resetAll}>
                Aktifkan email lain
              </Button>
            </div>
          </>
        ) : status ? (
          <div className="flex flex-col gap-1.5">
            <p
              className={`flex items-center gap-2.5 text-[13.5px] font-bold ${
                status.kind === "ok"
                  ? "text-ok"
                  : status.kind === "warn"
                    ? "text-warn"
                    : status.kind === "err"
                      ? "text-err"
                      : "text-dim"
              }`}
            >
              {status.kind === "wait" ? (
                <Loader2 size={15} className="animate-spin-slow" aria-hidden />
              ) : status.kind === "ok" ? (
                <Check size={15} aria-hidden />
              ) : status.kind === "warn" ? (
                <AlertTriangle size={15} aria-hidden />
              ) : status.kind === "err" ? (
                <X size={15} aria-hidden />
              ) : null}
              {status.label}
              {status.kind === "wait" ? "…" : ""}
            </p>
            {status.message && (
              <p className="pl-[25px] text-[12.5px] leading-relaxed text-dim">{status.message}</p>
            )}
          </div>
        ) : (
          <p className="text-[12.5px] leading-relaxed text-mute">
            Status aktivasi akan tampil di sini.
          </p>
        )}
      </div>
    </div>
  );
}
