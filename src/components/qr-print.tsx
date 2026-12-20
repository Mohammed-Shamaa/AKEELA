"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { menuUrl } from "@/lib/menu";
export default function QrPrint() {
  const [qr, setQr] = useState("");
  useEffect(() => {
    import("qrcode")
      .then((QR) =>
        QR.toDataURL(menuUrl(window.location.origin), {
          width: 1000,
          margin: 3,
          errorCorrectionLevel: "M",
          color: { dark: "#18231e", light: "#ffffff" },
        }),
      )
      .then(setQr);
  }, []);
  return (
    <main className="qr-print-page">
      <div className="print-actions">
        <Link href="/admin">العودة للإدارة</Link>
        <button className="primary" onClick={() => window.print()}>
          طباعة الكود
        </button>
        {qr && (
          <a href={qr} download="akeela-menu-qr.png">
            تنزيل صورة PNG
          </a>
        )}
      </div>
      <div className="print-card">
        <img className="print-logo" src="/logo.jpg" alt="مطاعم عكيلة" />
        <p className="overline">أصالة من ١٩٥٥</p>
        <h1>المنيو بين إيديك.</h1>
        <p>امسح الكود… واختار لقمتك الحلوة.</p>
        {qr && (
          <img
            className="print-qr"
            src={qr}
            width="320"
            height="320"
            alt="رمز QR لفتح منيو عكيلة"
          />
        )}
        <strong>سلسلة مطاعم عكيلة</strong>
        <span>للمأكولات الشعبية</span>
        <small>وجّه كاميرا هاتفك إلى الكود لفتح المنيو</small>
      </div>
    </main>
  );
}
