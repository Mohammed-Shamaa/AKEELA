import { getItems } from "@/lib/db";
import Menu from "@/components/heritage-menu";
export const dynamic = "force-dynamic";
export default async function MenuPage() {
  const items = await getItems();
  return (
    <Menu
      items={items.filter((item) => item.available)}
      demo={!process.env.DATABASE_URL}
    />
  );
}
