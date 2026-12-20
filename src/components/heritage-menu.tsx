"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  Check,
  ChevronLeft,
  Coffee,
  Flame,
  Grid2X2,
  Leaf,
  List,
  QrCode,
  Salad,
  Sandwich,
  Search,
  ShieldCheck,
  Soup,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";
import {
  categories,
  currency,
  money,
  menuPath,
  menuUrl,
  type MenuItem,
} from "@/lib/menu";
import "@/app/heritage.css";

const icons = {
  utensils: Utensils,
  sandwich: Sandwich,
  soup: Soup,
  salad: Salad,
  cup: Coffee,
};
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();
const arabic = (n: number) =>
  new Intl.NumberFormat("ar").format(n).padStart(2, "٠");
function Ornament({ className = "" }: { className?: string }) {
  return (
    <span className={`h-ornament ${className}`} aria-hidden="true">
      <i />
      <span>❧</span>
      <b>✦</b>
      <span>☙</span>
      <i />
    </span>
  );
}

export default function HeritageMenu({
  items,
  demo,
}: {
  items: MenuItem[];
  demo: boolean;
}) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [offers, setOffers] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (category === "all" || category === i.category) &&
          (!offers || i.salePrice !== null) &&
          normalize(`${i.name} ${i.description}`).includes(normalize(query)),
      ),
    [items, category, offers, query],
  );
  const activeCategory = categories.find((c) => c.id === category)!;
  const saleCount = items.filter((i) => i.salePrice !== null).length;
  useEffect(() => {
    if (selected || qrOpen) dialog.current?.showModal();
    else dialog.current?.close();
  }, [selected, qrOpen]);
  useEffect(() => {
    if (qrOpen)
      import("qrcode")
        .then((QR) =>
          QR.toDataURL(menuUrl(window.location.origin), {
            width: 700,
            margin: 3,
            color: { dark: "#233b2f", light: "#ffffff" },
          }),
        )
        .then(setQrImage)
        .catch(() => setQrImage(""));
  }, [qrOpen]);
  useEffect(() => {
    const nodes = root.current?.querySelectorAll(".h-reveal");
    if (
      !nodes ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    )
      return;
    root.current?.classList.add("h-animated");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("h-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [filtered, view]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const length =
          document.documentElement.scrollHeight - window.innerHeight;
        root.current?.style.setProperty(
          "--read",
          String(length > 0 ? window.scrollY / length : 0),
        );
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  const close = () => {
    setSelected(null);
    setQrOpen(false);
    setCopied(false);
  };
  function tilt(event: React.PointerEvent<HTMLButtonElement>) {
    if (
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--tilt-x",
      `${(-(event.clientY - rect.top - rect.height / 2) / rect.height) * 3}deg`,
    );
    event.currentTarget.style.setProperty(
      "--tilt-y",
      `${((event.clientX - rect.left - rect.width / 2) / rect.width) * 3}deg`,
    );
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(menuUrl(window.location.origin));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="heritage" ref={root}>
      <div className="h-reading-line" aria-hidden="true" />
      <div className="h-top-pattern" aria-hidden="true" />
      <header className="h-header h-wrap" id="top">
        <Link href={menuPath} className="h-brand" aria-label="منيو مطاعم عكيلة">
          <span className="h-logo-frame">
            <img
              src="/logo.jpg"
              alt="شعار مطاعم عكيلة"
              width="64"
              height="64"
            />
          </span>
          <span>
            <strong>عكيلة</strong>
            <small>للمأكولات الشعبية</small>
          </span>
        </Link>
        <div className="h-header-motto">
          للأصالة مذاق…<span>وللطعم حكاية</span>
        </div>
        <button
          className="h-share-button"
          onClick={() => setQrOpen(true)}
          aria-label="كود المنيو ومشاركته"
        >
          <QrCode size={18} />
          <span>شارك المنيو</span>
          <ArrowUpLeft size={15} />
        </button>
      </header>
      <main id="menu">
        <section className="h-frontispiece h-wrap" aria-label="قائمة الطعام">
          <div className="h-corner h-corner-right" aria-hidden="true" />
          <div className="h-corner h-corner-left" aria-hidden="true" />
          <span className="h-year-medallion" aria-label="منذ عام ١٩٥٥">
            <span>حكاية أصيلة</span>
            <b>١٩٥٥</b>
            <small>من جيل لجيل</small>
          </span>
          <div className="h-menu-heading">
            <div className="h-kicker">
              <span /> سلسلة مطاعم عكيلة <span />
            </div>
            <h1>
              قائمة <em>على الأصول</em>
              <span className="h-title-flourish" aria-hidden="true">
                ❧
              </span>
            </h1>
            <p>فلافل سخنة، حمّص بلدي… ولقمة بتردّ الروح.</p>
            <Ornament />
          </div>
          <span className="h-side-note" aria-hidden="true">
            <Leaf size={19} />
            <span>
              طازة كل يوم
              <br />
              <b>ومعمولة بمحبة</b>
            </span>
          </span>
        </section>
        <div className="h-navigation">
          <div className="h-wrap h-tabs-row">
            <div className="h-tabs" aria-label="تصنيفات المنيو">
              {categories.map((c) => {
                const Icon = icons[c.icon];
                return (
                  <button
                    key={c.id}
                    className={`h-tab ${category === c.id ? "h-active" : ""}`}
                    aria-pressed={category === c.id}
                    onClick={() => setCategory(c.id)}
                  >
                    <Icon size={18} />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              className={`h-offers ${offers ? "h-offers-active" : ""}`}
              aria-pressed={offers}
              onClick={() => setOffers(!offers)}
            >
              <Flame size={17} />
              <span>العروض</span>
              {saleCount > 0 && <b>{saleCount}</b>}
            </button>
          </div>
        </div>
        <section className="h-wrap h-menu-content" aria-label="أصناف الطعام">
          <div className="h-tools">
            <label className="h-search">
              <Search size={19} />
              <input
                type="search"
                aria-label="ابحث عن صنف"
                placeholder="أي طعم عبالك اليوم؟"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button aria-label="مسح البحث" onClick={() => setQuery("")}>
                  <X size={15} />
                </button>
              )}
            </label>
            <span className="h-currency-note">
              الأسعار بالشيكل <b>₪</b>
            </span>
            <div className="h-view-switch">
              <button
                className={view === "grid" ? "h-chosen" : ""}
                aria-label="عرض شبكي"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
              >
                <Grid2X2 size={17} />
              </button>
              <button
                className={view === "list" ? "h-chosen" : ""}
                aria-label="عرض قائمة"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <List size={19} />
              </button>
            </div>
          </div>
          <div className="h-section-line">
            <h2 key={activeCategory.id}>
              {offers ? "عروض من القلب" : activeCategory.name}
              <span> / {arabic(filtered.length)}</span>
            </h2>
            <span className="h-section-rule" />
            <Sparkles size={15} aria-hidden="true" />
          </div>
          {(demo ||
            items.some((i) =>
              [
                "falafel-sandwich",
                "hummus",
                "falafel-plate",
                "foul",
                "fries",
                "tea",
              ].includes(i.id),
            )) && (
            <p className="h-demo-note">
              الأصناف والأسعار الحالية تجريبية لحين اعتماد المنيو من إدارة
              المطعم.
            </p>
          )}
          <div
            className={`h-dishes ${view === "list" ? "h-list" : ""}`}
            ref={results}
            key={`${category}-${offers}-${view}`}
            aria-live="polite"
          >
            {filtered.map((item, index) => (
              <button
                className="h-dish food-card h-reveal"
                key={item.id}
                style={
                  {
                    "--stagger": `${Math.min(index % 3, 2) * 90}ms`,
                  } as React.CSSProperties
                }
                onPointerMove={tilt}
                onPointerLeave={(e) => {
                  e.currentTarget.style.setProperty("--tilt-x", "0deg");
                  e.currentTarget.style.setProperty("--tilt-y", "0deg");
                }}
                onClick={() => setSelected(item)}
              >
                <div className="h-dish-photo">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading={index < 3 ? "eager" : "lazy"}
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith("/images/falafel.jpg"))
                        e.currentTarget.src = "/images/falafel.jpg";
                    }}
                  />
                  <span className="h-photo-vignette" />
                  {item.salePrice !== null && (
                    <span className="h-sale-seal">
                      <Flame size={13} />
                      <span>
                        عرض خاص
                        <b>
                          −{Math.round((1 - item.salePrice / item.price) * 100)}
                          ٪
                        </b>
                      </span>
                    </span>
                  )}
                  <span className="h-photo-caption">
                    {categories.find((c) => c.id === item.category)?.name}
                  </span>
                  <span className="h-dish-open" aria-hidden="true">
                    <ArrowUpLeft size={21} />
                  </span>
                </div>
                <div className="h-dish-body">
                  <div className="h-dish-title">
                    <h3>{item.name}</h3>
                    <span>{arabic(index + 1)}</span>
                  </div>
                  <p>{item.description}</p>
                  <div className="h-dish-rule">
                    <i />
                    <span>✧</span>
                    <i />
                  </div>
                  <div className="h-dish-bottom">
                    <span className="h-dish-price price">
                      {money(item.salePrice ?? item.price)}
                      <small>{currency}</small>
                      {item.salePrice !== null && (
                        <del>{money(item.price)}</del>
                      )}
                    </span>
                    <span className="h-details">
                      حكاية الطبق <ChevronLeft size={14} />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="h-empty empty-state">
              <Soup size={43} />
              <h3>لسّه في طعَم بتدور عليه؟</h3>
              <p>جرّب كلمة ثانية أو استكشف باقي الأصناف.</p>
              <button
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setOffers(false);
                }}
              >
                شوف كل الأصناف <ChevronLeft size={16} />
              </button>
            </div>
          )}
          <div className="h-allergen">
            <ShieldCheck size={17} />
            <p>عندك حساسية من مكوّن معيّن؟ اسأل فريقنا قبل الطلب.</p>
          </div>
        </section>
        <div className="h-closing h-wrap h-reveal">
          <Ornament />
          <p>
            صحتين… <em>والبيت بيتكم.</em>
          </p>
          <span>طعم بنحافظ عليه، ومحبة بنشارككم إياها.</span>
        </div>
      </main>
      <footer className="h-footer">
        <div className="h-wrap h-footer-inner">
          <span>
            عكيلة <b>•</b> أصالة من ١٩٥٥
          </span>
          <small>© {new Date().getFullYear()} جميع الحقوق محفوظة</small>
          <Link href="/admin">
            <ShieldCheck size={13} /> إدارة المطعم
          </Link>
        </div>
        <div className="h-bottom-pattern" aria-hidden="true" />
      </footer>
      <dialog
        ref={dialog}
        className="h-dialog"
        onCancel={close}
        onClose={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        aria-labelledby="h-dialog-title"
      >
        <button className="h-dialog-close" onClick={close} aria-label="إغلاق">
          <X size={21} />
        </button>
        {selected && (
          <>
            <div className="h-dialog-photo">
              <img src={selected.image} alt={selected.name} />
              <span>من مطبخ عكيلة… بكل محبة</span>
            </div>
            <div className="h-dialog-body">
              <span className="h-dialog-category">
                {categories.find((c) => c.id === selected.category)?.name}
              </span>
              <h2 id="h-dialog-title">{selected.name}</h2>
              <Ornament />
              <p>{selected.description}</p>
              <div className="h-dialog-price">
                <span className="h-dish-price">
                  {money(selected.salePrice ?? selected.price)}
                  <small>{currency}</small>
                </span>
                {selected.salePrice !== null && (
                  <>
                    <del>
                      {money(selected.price)} {currency}
                    </del>
                    <span>عرض خاص</span>
                  </>
                )}
              </div>
              <small className="h-ingredient-note">
                <Leaf size={15} /> اسأل فريقنا عن المكونات ومسببات الحساسية قبل
                الطلب.
              </small>
            </div>
          </>
        )}
        {qrOpen && (
          <div className="h-qr-content">
            <span className="h-kicker">الطعم الحلو… بتشارك</span>
            <h2 id="h-dialog-title">منيو عكيلة بين إيديك</h2>
            <Ornament />
            <p>امسح الكود لفتح الأصناف والأسعار مباشرةً.</p>
            {qrImage ? (
              <img
                className="qr-image"
                src={qrImage}
                alt="باركود يفتح قائمة الطعام مباشرة"
                width="250"
                height="250"
              />
            ) : (
              <p>جاري تحضير الكود…</p>
            )}
            <button className="h-copy-link" onClick={copyLink}>
              {copied ? <Check size={18} /> : <QrCode size={18} />}
              {copied ? "تم نسخ رابط المنيو" : "انسخ رابط المنيو"}
            </button>
            {qrImage && (
              <a
                className="h-download"
                href={qrImage}
                download="akeela-menu-qr.png"
              >
                تنزيل الكود للطباعة
              </a>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
