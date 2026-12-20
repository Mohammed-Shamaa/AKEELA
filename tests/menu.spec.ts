import { test, expect } from "@playwright/test";
import sharp from "sharp";
import jsQR from "jsqr";

async function decodeQr(src: string) {
  const { data, info } = await sharp(Buffer.from(src.split(",")[1], "base64"))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data;
}

test("menu search, categories, offers and item details", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("قائمة");
  await page.getByRole("button", { name: "المشروبات", exact: true }).click();
  await expect(page.locator(".food-card")).toHaveCount(1);
  await expect(page.locator(".food-card")).toContainText("شاي بالنعناع");
  await page.getByRole("button", { name: "كل الأصناف", exact: true }).click();
  await page
    .getByRole("searchbox", { name: "ابحث عن صنف", exact: true })
    .fill("حمص");
  await expect(page.locator(".food-card")).toHaveCount(1);
  await page.locator(".food-card").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("حمّص بالطحينة");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "مسح البحث", exact: true }).click();
  await page.locator(".h-offers").click();
  await expect(page.locator(".food-card")).toHaveCount(1);
  await expect(page.locator(".food-card del")).toBeVisible();
  await page.locator(".h-offers").click();
  await page
    .getByRole("searchbox", { name: "ابحث عن صنف", exact: true })
    .fill("غيرموجود");
  await expect(page.locator(".empty-state")).toBeVisible();
});

test("QR code is generated locally and downloadable", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "كود المنيو", exact: false }).click();
  await expect(page.locator(".qr-image")).toHaveAttribute(
    "src",
    /^data:image\/png/,
  );
  expect(
    await decodeQr((await page.locator(".qr-image").getAttribute("src"))!),
  ).toBe("http://localhost:3000/menu");
  await expect(
    page.getByRole("link", { name: "تنزيل الكود للطباعة" }),
  ).toHaveAttribute("download", "akeela-menu-qr.png");
});

for (const width of [360, 390, 768, 1440]) {
  test(`responsive layout and loaded images at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator(".h-dish").first()).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      for (const image of document.images) {
        image.loading = "eager";
      }
    });
    await expect
      .poll(() =>
        page.evaluate(() =>
          Array.from(document.images)
            .filter((i) => !i.complete || !i.naturalWidth)
            .map((i) => i.src),
        ),
      )
      .toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `artifacts/menu-${width}.png`,
      fullPage: true,
    });
  });
}

test("API rejects unauthenticated changes and cross-origin requests", async ({
  request,
}) => {
  const response = await request.post("/api/items", {
    headers: { origin: "http://localhost:3000" },
    data: {},
  });
  expect(response.status()).toBe(401);
  const imageResponse = await request.post("/api/images", {
    headers: { origin: "http://localhost:3000" },
  });
  expect(imageResponse.status()).toBe(401);
  expect((await request.get("/api/images/not-an-id")).status()).toBe(404);
  const csrf = await request.post("/api/auth", {
    headers: { origin: "https://example.com" },
    data: { password: "invalid" },
  });
  expect(csrf.status()).toBe(403);
});

test("owner can add, validate discounts, edit, hide and delete an item", async ({
  page,
  request,
}) => {
  test.skip(!process.env.ADMIN_PASSWORD, "Requires local admin configuration");
  const origin = "http://localhost:3000";
  await page.goto("/admin");
  await page
    .getByLabel("كلمة المرور", { exact: true })
    .fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "دخول لوحة الإدارة" }).click();
  await expect(
    page.getByRole("heading", { name: "منيو المطعم" }),
  ).toBeVisible();
  await page.goto("/admin/qr");
  await expect(page.locator(".print-qr")).toHaveAttribute(
    "src",
    /^data:image\/png/,
  );
  expect(
    await decodeQr((await page.locator(".print-qr").getAttribute("src"))!),
  ).toBe("http://localhost:3000/menu");
  await page.screenshot({ path: "artifacts/qr-print.png", fullPage: true });
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "منيو المطعم" }),
  ).toBeVisible();
  await page.screenshot({
    path: "artifacts/admin-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "artifacts/admin-mobile.png", fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  const name = `صنف اختبار ${Date.now()}`;
  let uploadedImage: string | undefined;
  let itemId: string | undefined;
  try {
    await page.getByRole("button", { name: "إضافة صنف", exact: true }).click();
    const invalidImage = await page.request.post("/api/images", {
      headers: { origin },
      multipart: {
        image: {
          name: "invalid.jpg",
          mimeType: "image/jpeg",
          buffer: Buffer.from("not an image"),
        },
      },
    });
    expect(invalidImage.status()).toBe(415);
    const uploadResponse = page.waitForResponse(
      (r) => r.url().endsWith("/api/images") && r.request().method() === "POST",
    );
    await page
      .getByLabel("رفع صورة الصنف من الجهاز")
      .setInputFiles("public/images/hummus.jpg");
    const upload = await uploadResponse;
    expect(upload.status()).toBe(201);
    uploadedImage = (await upload.json()).url;
    await expect(page.locator(".upload-success")).toBeVisible();
    await expect(page.locator(".upload-zone")).toHaveCSS(
      "border-top-style",
      "dashed",
    );
    await page
      .locator(".image-upload-field")
      .screenshot({ path: "artifacts/photo-upload.png" });
    await expect(page.locator(".upload-preview img")).toHaveAttribute(
      "src",
      uploadedImage!,
    );
    await page.getByLabel("اسم الصنف", { exact: true }).fill(name);
    await page
      .getByLabel("وصف الصنف", { exact: true })
      .fill("صنف للتحقق من عمل لوحة الإدارة");
    await page.getByRole("spinbutton", { name: /^السعر الأصلي/ }).fill("20");
    await page.getByLabel("أضف عرضًا على هذا الصنف").check();
    await page.getByLabel("السعر بعد العرض", { exact: false }).fill("25");
    await page.getByRole("button", { name: "حفظ الصنف", exact: true }).click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "أقل من السعر الأصلي",
    );
    await page.getByLabel("السعر بعد العرض", { exact: false }).fill("15");
    const saved = page.waitForResponse(
      (r) => r.url().endsWith("/api/items") && r.request().method() === "POST",
    );
    await page.getByRole("button", { name: "حفظ الصنف", exact: true }).click();
    itemId = (await (await saved).json()).id;
    await expect(page.getByRole("row").filter({ hasText: name })).toBeVisible();
    await page
      .getByRole("button", { name: `تعديل ${name}`, exact: true })
      .click();
    await page.getByRole("spinbutton", { name: /^السعر الأصلي/ }).fill("22");
    await page.getByRole("button", { name: "حفظ الصنف", exact: true }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await page.goto("/");
    await page
      .getByRole("searchbox", { name: "ابحث عن صنف", exact: true })
      .fill(name);
    await expect(page.locator(".food-card")).toHaveCount(1);
    await expect(page.locator(".food-card .price")).toContainText("١٥");
    await expect(page.locator(".food-card img")).toHaveAttribute(
      "src",
      uploadedImage!,
    );
    const fetched = await request.get(uploadedImage!);
    expect(fetched.status()).toBe(200);
    expect(fetched.headers()["content-type"]).toBe("image/webp");
    await page.goto("/admin");
    await page
      .getByRole("button", { name: `تعديل ${name}`, exact: true })
      .click();
    await page.getByLabel("إظهار الصنف في المنيو", { exact: true }).uncheck();
    await page.getByRole("button", { name: "حفظ الصنف", exact: true }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await page.goto("/");
    await page
      .getByRole("searchbox", { name: "ابحث عن صنف", exact: true })
      .fill(name);
    await expect(page.locator(".food-card")).toHaveCount(0);
    await page.goto("/admin");
    await page
      .getByRole("button", { name: `حذف ${name}`, exact: true })
      .click();
    await page
      .getByRole("button", { name: "نعم، احذف الصنف", exact: true })
      .click();
    await expect(page.getByRole("row").filter({ hasText: name })).toHaveCount(
      0,
    );
    await page.getByRole("button", { name: "تسجيل الخروج" }).click();
    await expect(
      page.getByRole("button", { name: "دخول لوحة الإدارة" }),
    ).toBeVisible();
  } finally {
    if (itemId) {
      await request.post("/api/auth", {
        headers: { origin, "x-real-ip": "test-cleanup" },
        data: { password: process.env.ADMIN_PASSWORD },
      });
      await request.delete(`/api/items/${itemId}`, { headers: { origin } });
    }
  }
});

test("QR destination opens the menu immediately with ornamental animations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const redirect = await page.request.get("/", { maxRedirects: 0 });
  expect(redirect.status()).toBe(307);
  expect(redirect.headers().location).toBe("/menu");
  await page.goto("/");
  await expect(page).toHaveURL(/\/menu$/);
  await expect(page.locator(".intro")).toHaveCount(0);
  await expect(page.locator(".h-tab").first()).toBeVisible();
  await expect(page.locator(".h-dish").first()).toBeVisible();
  await expect(page.locator(".h-logo-frame img")).toBeVisible();
  await expect(page.locator(".h-dish").first()).toHaveCSS("opacity", "1");
  await page.screenshot({
    path: "artifacts/heritage-animated.png",
    fullPage: true,
  });
});
