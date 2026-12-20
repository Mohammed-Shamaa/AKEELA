import { z } from "zod";

export const categories = [
  { id: "all", name: "كل الأصناف", icon: "utensils" },
  { id: "sandwiches", name: "السندويشات", icon: "sandwich" },
  { id: "plates", name: "الأطباق الشعبية", icon: "soup" },
  { id: "sides", name: "على الجنب", icon: "salad" },
  { id: "drinks", name: "المشروبات", icon: "cup" },
] as const;

export const itemSchema = z
  .object({
    name: z.string().trim().min(2, "اسم الصنف قصير جدًا").max(100),
    description: z.string().trim().max(350).default(""),
    category: z.enum(["sandwiches", "plates", "sides", "drinks"]),
    price: z
      .number()
      .finite()
      .positive("السعر يجب أن يكون أكبر من صفر")
      .max(10000)
      .multipleOf(0.01, "أدخل السعر بمنزلتين عشريتين كحد أقصى"),
    salePrice: z
      .number()
      .finite()
      .positive()
      .max(10000)
      .multipleOf(0.01, "أدخل سعر العرض بمنزلتين عشريتين كحد أقصى")
      .nullable()
      .default(null),
    image: z
      .string()
      .max(1000)
      .refine(
        (v) =>
          /^\/images\/[a-zA-Z0-9._-]+$/.test(v) ||
          /^\/api\/images\/[0-9a-f-]{36}$/.test(v) ||
          /^https:\/\//.test(v),
        "استخدم رابط صورة HTTPS أو صورة من المكتبة",
      ),
    available: z.boolean().default(true),
  })
  .refine((v) => v.salePrice === null || v.salePrice < v.price, {
    message: "سعر العرض يجب أن يكون أقل من السعر الأصلي",
    path: ["salePrice"],
  });
export type MenuItem = z.infer<typeof itemSchema> & { id: string };
export const menuPath = "/menu";
export const menuUrl = (origin: string) => `${origin}${menuPath}`;
export const currency = process.env.NEXT_PUBLIC_CURRENCY || "₪";
export const money = (n: number) =>
  new Intl.NumberFormat("ar-JO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
// Starter content only. The owner can replace every item and price in /admin.
export const starterItems: MenuItem[] = [
  {
    id: "falafel-sandwich",
    name: "سندويشة فلافل",
    description: "فلافل مقرمشة، خضار طازجة، مخلل وطحينة… بخبز عربي طري.",
    category: "sandwiches",
    price: 7,
    salePrice: null,
    image: "/images/sandwich.jpg",
    available: true,
  },
  {
    id: "hummus",
    name: "حمّص بالطحينة",
    description: "حمّص ناعم على أصوله، طحينة بلدية وزيت زيتون بكر.",
    category: "plates",
    price: 12,
    salePrice: null,
    image: "/images/hummus.jpg",
    available: true,
  },
  {
    id: "falafel-plate",
    name: "صحن فلافل",
    description: "حبات ذهبية، مقرمشة من برّا وطرية من جوّا. معمولة بكل حب.",
    category: "plates",
    price: 10,
    salePrice: 8,
    image: "/images/falafel.jpg",
    available: true,
  },
  {
    id: "foul",
    name: "فول مدمّس",
    description: "فول ساخن بتتبيلتنا الخاصة، ليمون وزيت زيتون.",
    category: "plates",
    price: 12,
    salePrice: null,
    image: "/images/foul.jpg",
    available: true,
  },
  {
    id: "fries",
    name: "بطاطا مقلية",
    description: "بطاطا ذهبية ومقرمشة مع رشة ملح خفيفة.",
    category: "sides",
    price: 7,
    salePrice: null,
    image: "/images/fries.jpg",
    available: true,
  },
  {
    id: "tea",
    name: "شاي بالنعناع",
    description: "كاسة شاي مزبوطة مع نعناع طازج. ختامها مسك.",
    category: "drinks",
    price: 3,
    salePrice: null,
    image: "/images/tea.jpg",
    available: true,
  },
];
