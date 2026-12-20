import { NextResponse } from "next/server";
import {
  cookieName,
  createSession,
  passwordMatches,
  sameOrigin,
} from "@/lib/auth";
import { db } from "@/lib/db";
import { createHash } from "node:crypto";

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "طلب غير مسموح" }, { status: 403 });
  if (
    !process.env.DATABASE_URL ||
    !process.env.ADMIN_PASSWORD ||
    !process.env.SESSION_SECRET
  )
    return NextResponse.json(
      { error: "لوحة الإدارة تحتاج إكمال إعداد متغيرات البيئة أولًا." },
      { status: 503 },
    );
  try {
    const { password } = await request.json();
    if (typeof password !== "string" || password.length > 256)
      return NextResponse.json(
        { error: "أدخل كلمة مرور صحيحة" },
        { status: 400 },
      );
    // Persistent rate limit works across serverless instances and cold starts.
    const ip = request.headers.get("x-real-ip") || "local";
    const key = createHash("sha256").update(ip).digest("hex");
    const bucket = Math.floor(Date.now() / 900000);
    const rows =
      await db()`INSERT INTO login_attempts (key, bucket, attempts) VALUES (${key}, ${bucket}, 1) ON CONFLICT (key, bucket) DO UPDATE SET attempts = login_attempts.attempts + 1 RETURNING attempts`;
    if (Number(rows[0].attempts) > 10)
      return NextResponse.json(
        { error: "محاولات كثيرة. حاول بعد ١٥ دقيقة." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    if (!passwordMatches(password))
      return NextResponse.json(
        { error: "كلمة المرور غير صحيحة" },
        { status: 401 },
      );
    const response = NextResponse.json({ ok: true });
    response.cookies.set(cookieName, await createSession(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (error) {
    console.error(
      "Admin sign-in failed",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "تعذّر تسجيل الدخول. تأكد من إعدادات الاتصال وحاول مجددًا." },
      { status: 503 },
    );
  }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "طلب غير مسموح" }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
