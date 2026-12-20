"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
export default function Login({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const password = new FormData(event.currentTarget).get("password");
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذّر تسجيل الدخول");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "تحقق من اتصال الإنترنت");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <div className="login-card">
        <img src="/logo.jpg" width="102" height="102" alt="مطاعم عكيلة" />
        <h1>أهلًا بصاحب الطعم.</h1>
        <p>سجّل دخولك لإدارة الأصناف والأسعار والعروض.</p>
        {!configured && (
          <p className="login-help">
            لوحة الإدارة غير مهيّأة بعد. راجع تعليمات الإعداد في ملف README.
          </p>
        )}
        {error && (
          <p role="alert" className="admin-message error">
            {error}
          </p>
        )}
        <form onSubmit={submit}>
          <label className="form-field">
            كلمة المرور
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="أدخل كلمة مرور الإدارة"
              required
              maxLength={256}
              disabled={busy || !configured}
            />
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || !configured}
          >
            {busy ? "جاري تسجيل الدخول…" : "دخول لوحة الإدارة"}
            <LockKeyhole size={17} />
          </button>
        </form>
        <Link href="/">
          الرجوع للمنيو <ArrowLeft size={12} />
        </Link>
      </div>
    </main>
  );
}
