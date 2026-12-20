import { getItems } from "@/lib/db";
import Menu from "@/components/menu";
export const dynamic = "force-dynamic";
export default async function Page() {
  const items = await getItems();
  return (
    <Menu
      items={items.filter((item) => item.available)}
      demo={!process.env.DATABASE_URL}
    />
  );
}
