import type { Metadata } from "next";
import { isAdmin } from "@/lib/auth";
import { getItems } from "@/lib/db";
import Admin from "@/components/admin";
import Login from "@/components/login";
export const metadata: Metadata = {
  title: "إدارة المنيو | عكيلة",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  if (!(await isAdmin()))
    return (
      <Login
        configured={Boolean(
          process.env.DATABASE_URL &&
          process.env.ADMIN_PASSWORD &&
          process.env.SESSION_SECRET,
        )}
      />
    );
  return <Admin items={await getItems()} />;
}
