export default function Loading() {
  return (
    <main className="menu-loading" aria-busy="true" aria-label="تحميل المنيو">
      <div className="menu-loading-brand">
        <img src="/logo.jpg" width="48" height="48" alt="عكيلة" />
        <span>
          قائمة عكيلة<small>جاري تحميل الأصناف…</small>
        </span>
      </div>
      <div className="menu-loading-rule" />
      <div className="menu-skeletons" aria-hidden="true">
        <div />
        <div />
        <div />
      </div>
    </main>
  );
}
