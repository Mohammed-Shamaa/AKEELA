import "server-only";
import { neon } from "@neondatabase/serverless";
import { starterItems, type MenuItem } from "./menu";

export function db() {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL is not configured");
  return neon(process.env.DATABASE_URL);
}
export async function getItems(): Promise<MenuItem[]> {
  if (!process.env.DATABASE_URL) return starterItems;
  const rows =
    await db()`SELECT id, name, description, category, price, sale_price, image, available FROM menu_items ORDER BY created_at, id`;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    category: r.category,
    price: Number(r.price),
    salePrice: r.sale_price === null ? null : Number(r.sale_price),
    image: r.image,
    available: r.available,
  }));
}
