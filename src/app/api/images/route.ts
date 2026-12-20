import { NextResponse } from "next/server";
import sharp from "sharp";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { db } from "@/lib/db";
export const runtime = "nodejs";
const maxBytes = 4 * 1024 * 1024;
export async function POST(request: Request) {
  if (!sameOrigin(request) || !(await isAdmin()))
    return NextResponse.json({ error: "سجّل الدخول أولًا" }, { status: 401 });
  if (Number(request.headers.get("content-length") || 0) > maxBytes + 32768)
    return NextResponse.json(
      { error: "حجم الصورة كبير. اختر صورة أصغر من ٤ ميغابايت." },
      { status: 413 },
    );
  try {
    const form = await request.formData();
    const file = form.get("image");
    if (!(file instanceof File) || file.size === 0)
      return NextResponse.json({ error: "اختر صورة للصنف." }, { status: 400 });
    if (file.size > maxBytes)
      return NextResponse.json(
        { error: "حجم الصورة كبير. الحد الأقصى ٤ ميغابايت." },
        { status: 413 },
      );
    let output: Buffer;
    try {
      const input = Buffer.from(await file.arrayBuffer());
      const processor = sharp(input, {
        limitInputPixels: 64000000,
        animated: false,
      });
      const metadata = await processor.metadata();
      if (
        !["jpeg", "png", "webp", "avif", "heif"].includes(metadata.format || "")
      )
        return NextResponse.json(
          { error: "اختر صورة بصيغة JPG أو PNG أو WebP أو AVIF." },
          { status: 415 },
        );
      output = await processor
        .rotate()
        .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      if (output.length > 2000000)
        return NextResponse.json(
          { error: "الصورة كبيرة بعد المعالجة. جرّب صورة أبسط." },
          { status: 413 },
        );
    } catch {
      return NextResponse.json(
        {
          error: "تعذّر قراءة الصورة. جرّب حفظها بصيغة JPG أو PNG ورفعها مجددًا.",
        },
        { status: 415 },
      );
    }
    const id = crypto.randomUUID();
    await db()`INSERT INTO menu_images (id, data) VALUES (${id}, decode(${output.toString("base64")}, 'base64'))`;
    return NextResponse.json({ url: `/api/images/${id}` }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "تعذّر رفع الصورة. حاول مجددًا." },
      { status: 500 },
    );
  }
}
