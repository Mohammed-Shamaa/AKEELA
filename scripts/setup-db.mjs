import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL first");
const sql = neon(process.env.DATABASE_URL);
const schema = await readFile(
  new URL("../db/schema.sql", import.meta.url),
  "utf8",
);
await sql.transaction(
  schema
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => sql.query(s)),
);
console.log("Database schema is ready.");
if (process.argv.includes("--seed")) {
  const items = [
    [
      "falafel-sandwich",
      "سندويشة فلافل",
      "فلافل مقرمشة، خضار طازجة، مخلل وطحينة… بخبز عربي طري.",
      "sandwiches",
      7,
      null,
      "/images/sandwich.jpg",
    ],
    [
      "hummus",
      "حمّص بالطحينة",
      "حمّص ناعم على أصوله، طحينة بلدية وزيت زيتون بكر.",
      "plates",
      12,
      null,
      "/images/hummus.jpg",
    ],
    [
      "falafel-plate",
      "صحن فلافل",
      "حبات ذهبية، مقرمشة من برّا وطرية من جوّا. معمولة بكل حب.",
      "plates",
      10,
      8,
      "/images/falafel.jpg",
    ],
    [
      "foul",
      "فول مدمّس",
      "فول ساخن بتتبيلتنا الخاصة، ليمون وزيت زيتون.",
      "plates",
      12,
      null,
      "/images/foul.jpg",
    ],
    [
      "fries",
      "بطاطا مقلية",
      "بطاطا ذهبية ومقرمشة مع رشة ملح خفيفة.",
      "sides",
      7,
      null,
      "/images/fries.jpg",
    ],
    [
      "tea",
      "شاي بالنعناع",
      "كاسة شاي مزبوطة مع نعناع طازج. ختامها مسك.",
      "drinks",
      3,
      null,
      "/images/tea.jpg",
    ],
  ];
  await sql.transaction(
    items.map(
      (i) =>
        sql`INSERT INTO menu_items (id, name, description, category, price, sale_price, image) VALUES (${i[0]}, ${i[1]}, ${i[2]}, ${i[3]}, ${i[4]}, ${i[5]}, ${i[6]}) ON CONFLICT (id) DO NOTHING`,
    ),
  );
  console.log("Demo menu added without overwriting existing items.");
}
