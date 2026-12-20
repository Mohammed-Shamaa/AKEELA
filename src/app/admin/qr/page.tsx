import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import QrPrint from "@/components/qr-print";
export default async function QrPage() {
  if (!(await isAdmin())) redirect("/admin");
  return <QrPrint />;
}
