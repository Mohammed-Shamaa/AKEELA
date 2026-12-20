import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { db } from "@/lib/db";
import { itemSchema } from "@/lib/menu";

export async function POST(request: Request) {
  if (!sameOrigin(request) || !(await isAdmin()))
    return NextResponse.json({ error: "سجّل الدخول أولًا" }, { status: 401 });
  try {
    const result = itemSchema.safeParse(await request.json());
    if (!result.success)
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 },
      );
    const i = result.data;
    const id = crypto.randomUUID();
    await db()`INSERT INTO menu_items (id, name, description, category, price, sale_price, image, available) VALUES (${id}, ${i.name}, ${i.description}, ${i.category}, ${i.price}, ${i.salePrice}, ${i.image}, ${i.available})`;
    return NextResponse.json({ id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "تعذّر حفظ الصنف. حاول مجددًا." },
      { status: 500 },
    );
  }
}
