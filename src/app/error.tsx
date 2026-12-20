"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="status-page">
      <img src="/logo.jpg" width="100" height="100" alt="عكيلة" />
      <h1>المنيو عم يتحضّر</h1>
      <p>تعذّر تحميل الأصناف حاليًا. جرّب مرة ثانية بعد لحظات.</p>
      <button className="primary" onClick={reset}>
        حاول مرة ثانية
      </button>
    </main>
  );
}
