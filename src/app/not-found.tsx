import Link from "next/link";
export default function NotFound() {
  return (
    <main className="status-page">
      <h1>الصفحة مش موجودة</h1>
      <Link className="primary" href="/">
        ارجع للمنيو
      </Link>
    </main>
  );
}
