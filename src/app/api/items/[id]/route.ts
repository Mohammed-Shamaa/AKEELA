import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { db } from "@/lib/db";
import { itemSchema } from "@/lib/menu";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Context) {
  if (!sameOrigin(request) || !(await isAdmin()))
    return NextResponse.json({ error: "سجّل الدخول أولًا" }, { status: 401 });
  try {
    const { id } = await params;
    const result = itemSchema.safeParse(await request.json());
    if (!result.success)
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 },
      );
    const i = result.data;
    const rows =
      await db()`UPDATE menu_items SET name=${i.name}, description=${i.description}, category=${i.category}, price=${i.price}, sale_price=${i.salePrice}, image=${i.image}, available=${i.available}, updated_at=now() WHERE id=${id} RETURNING id`;
    if (!rows.length)
      return NextResponse.json({ error: "الصنف غير موجود" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "تعذّر تعديل الصنف. حاول مجددًا." },
      { status: 500 },
    );
  }
}
export async function DELETE(request: Request, { params }: Context) {
  if (!sameOrigin(request) || !(await isAdmin()))
    return NextResponse.json({ error: "سجّل الدخول أولًا" }, { status: 401 });
  try {
    const { id } = await params;
    const rows = await db()`DELETE FROM menu_items WHERE id=${id} RETURNING id`;
    if (!rows.length)
      return NextResponse.json({ error: "الصنف غير موجود" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "تعذّر حذف الصنف. حاول مجددًا." },
      { status: 500 },
    );
  }
}
