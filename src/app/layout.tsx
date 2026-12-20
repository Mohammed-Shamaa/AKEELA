import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000"),
  ),
  title: "عكيلة | طعم الأصالة من ١٩٥٥",
  description:
    "سلسلة مطاعم عكيلة للمأكولات الشعبية. اكتشف منيو الفلافل والحمص والفول والأطباق الشعبية.",
  icons: { icon: "/logo.jpg", apple: "/logo.jpg" },
  openGraph: {
    title: "مطاعم عكيلة | المنيو",
    description: "أصالة بالطعم، ومحبة بكل لقمة.",
    locale: "ar_JO",
    type: "website",
    images: ["/logo.jpg"],
  },
};
export const viewport: Viewport = {
  themeColor: "#18231e",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
