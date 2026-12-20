"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpLeft,
  Check,
  ChefHat,
  ChevronLeft,
  Coffee,
  Flame,
  Grid2X2,
  Heart,
  Leaf,
  List,
  Search,
  ShieldCheck,
  Soup,
  Sandwich,
  Utensils,
  X,
  QrCode,
  Salad,
} from "lucide-react";
import Link from "next/link";
import "./portfolio-intro.css";
import { categories, currency, money, type MenuItem } from "@/lib/menu";

const icons = {
  utensils: Utensils,
  sandwich: Sandwich,
  soup: Soup,
  salad: Salad,
  cup: Coffee,
};

export default function Menu({
  items,
  demo,
}: {
  items: MenuItem[];
  demo: boolean;
}) {
  const [intro, setIntro] = useState(true);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [offers, setOffers] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [qr, setQr] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!intro) return;
    const skip = () => setIntro(false);
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") skip();
    };
    const timer = setTimeout(
      skip,
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 100
        : 3650,
    );
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", keyboard);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, [intro]);
  useEffect(() => {
    if (selected || qr) {
      dialog.current?.showModal();
    } else {
      dialog.current?.close();
    }
  }, [selected, qr]);
  useEffect(() => {
    if (qr)
      import("qrcode")
        .then((QR) =>
          QR.toDataURL(window.location.origin, {
            width: 600,
            margin: 3,
            color: { dark: "#18231e", light: "#ffffff" },
          }),
        )
        .then(setQrImage)
        .catch(() => setQrImage(""));
  }, [qr]);
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .toLowerCase();
  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (category === "all" || category === i.category) &&
          (!offers || i.salePrice !== null) &&
          normalize(`${i.name} ${i.description}`).includes(normalize(query)),
      ),
    [items, category, query, offers],
  );
  const close = () => {
    setSelected(null);
    setQr(false);
    setCopied(false);
  };
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <>
      {intro && (
        <div className="intro" aria-label="أهلًا وسهلًا في مطاعم عكيلة">
          <div className="intro-glow" aria-hidden="true" />
          <div className="intro-identity">
            <div className="intro-mark">
              <img src="/logo.jpg" alt="شعار مطاعم عكيلة" />
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="57" pathLength="100" />
              </svg>
            </div>
            <h2 className="intro-name" aria-label="سلسلة مطاعم عكيلة">
              {["سلسلة", "مطاعم", "عكيلة"].map((word, index) => (
                <span key={word} aria-hidden="true">
                  <b style={{ animationDelay: 900 + index * 115 + "ms" }}>
                    {word}
                  </b>
                </span>
              ))}
            </h2>
            <p className="intro-role">للمأكولات الشعبية</p>
          </div>
          <span className="intro-progress" aria-hidden="true" />
          <button onClick={() => setIntro(false)}>
            الدخول للمنيو <ChevronLeft size={15} />
          </button>
        </div>
      )}
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand" aria-label="عكيلة، الصفحة الرئيسية">
            <img src="/logo.jpg" width="52" height="52" alt="شعار عكيلة" />
            <span>
              عكيلة<small>أصالة من ١٩٥٥</small>
            </span>
          </Link>
          <nav aria-label="القائمة الرئيسية">
            <a className="nav-active" href="#menu">
              المنيو
            </a>
            <a href="#story">حكايتنا</a>
            <button onClick={() => setQr(true)}>
              شارك الطعم <QrCode size={15} />
            </button>
          </nav>
          <a className="header-cta" href="#menu">
            شو حاب تاكل؟ <ArrowUpLeft size={17} />
          </a>
        </div>
      </header>
      <main>
        <section className="hero" id="top">
          <div className="hero-grain" />
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="container hero-inner">
            <div className="hero-copy">
              <div className="eyebrow">
                <span /> من زمان… ولسّه على الأصول
              </div>
              <h1>
                لقمة بتجمعنا.
                <br />
                <span>وطعم من قلبنا.</span>
              </h1>
              <p>
                سلسلة مطاعم عكيلة للمأكولات الشعبية.
                <br />
                من أول حبّة فلافل لآخر لقمة حمّص، حكاية طعم وأصالة من سنة ١٩٥٥.
              </p>
              <div className="hero-actions">
                <a className="primary" href="#menu">
                  تصفّح المنيو <ArrowDown size={18} />
                </a>
                <span className="handmade">
                  <Heart size={17} /> معمولة بحب، إلكم
                </span>
              </div>
              <div className="hero-bottom">
                <span>
                  <Leaf size={17} /> مكونات طازجة
                </span>
                <i />
                <span>
                  <ChefHat size={18} /> وصفة متوارثة
                </span>
                <i />
                <span>
                  ١٩٥٥ <small>بداية الحكاية</small>
                </span>
              </div>
            </div>
            <div className="hero-visual">
              <span className="visual-word">على الأصول</span>
              <div className="food-ring">
                <img
                  className="hero-food"
                  src="/images/hero.jpg"
                  alt="فلافل ذهبية مع الحمص والخضار الطازجة"
                  fetchPriority="high"
                />
                <div className="food-shade" />
              </div>
              <div className="hero-logo">
                <img
                  src="/logo.jpg"
                  alt="مطاعم الحاج نمر عكيلة، تأسست عام ١٩٥٥"
                  width="138"
                  height="138"
                />
              </div>
              <div className="fresh-badge">
                <span className="badge-icon">
                  <Leaf size={24} />
                </span>
                <span>
                  طازة… كل يوم<small>والطعم هو الحكاية</small>
                </span>
              </div>
              <span className="hero-star star-one">✳</span>
              <span className="hero-star star-two">✦</span>
              <div className="visual-caption">
                <span /> THE TASTE OF TRADITION <span />
              </div>
            </div>
          </div>
          <div className="hero-scroll">
            <a href="#menu" aria-label="انتقل إلى المنيو">
              <ArrowDown size={16} />
            </a>
          </div>
        </section>
        <div className="ticker" aria-hidden="true">
          <div>
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>
                فلافل على أصولها <b>✳</b> حمّص من القلب <b>✳</b> لقمة هنيّة{" "}
                <b>✳</b> عكيلة من ١٩٥٥ <b>✳</b>
              </span>
            ))}
          </div>
        </div>
        <section className="menu-section container" id="menu">
          <div className="section-heading">
            <div>
              <div className="overline">
                <span /> اختار على ذوقك
              </div>
              <h2>
                منيو بيشبه <em>أصالتنا.</em>
              </h2>
              <p>أصناف بسيطة، مكونات طازجة، وطعم ما بينتسى.</p>
            </div>
            <div className="menu-note">
              <Utensils size={21} />
              <span>
                لقمتك الحلوة
                <br />
                <strong>بتبلّش من هون</strong>
              </span>
            </div>
          </div>
          <div className="menu-toolbar">
            <div className="categories" aria-label="تصنيفات المنيو">
              {categories.map((c) => {
                const Icon = icons[c.icon];
                return (
                  <button
                    key={c.id}
                    className={
                      category === c.id ? "category active" : "category"
                    }
                    onClick={() => setCategory(c.id)}
                    aria-pressed={category === c.id}
                  >
                    <Icon size={18} />
                    {c.name}
                  </button>
                );
              })}
            </div>
            <button
              className={`offers-button ${offers ? "selected" : ""}`}
              aria-pressed={offers}
              onClick={() => setOffers(!offers)}
            >
              <Flame size={17} /> العروض{" "}
              {items.some((i) => i.salePrice !== null) && (
                <span>{items.filter((i) => i.salePrice !== null).length}</span>
              )}
            </button>
          </div>
          <div className="menu-controls">
            <label className="search">
              <Search size={19} />
              <input
                type="search"
                placeholder="شو عبالك اليوم؟ ابحث عن صنف…"
                aria-label="ابحث عن صنف"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button aria-label="مسح البحث" onClick={() => setQuery("")}>
                  <X size={16} />
                </button>
              )}
            </label>
            <div className="result-controls">
              <span>{filtered.length} أصناف بكل حب</span>
              <div className="view-switch">
                <button
                  className={view === "grid" ? "chosen" : ""}
                  aria-label="عرض شبكي"
                  aria-pressed={view === "grid"}
                  onClick={() => setView("grid")}
                >
                  <Grid2X2 size={18} />
                </button>
                <button
                  className={view === "list" ? "chosen" : ""}
                  aria-label="عرض قائمة"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                >
                  <List size={20} />
                </button>
              </div>
            </div>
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
            <p className="demo-note">
              منيو تجريبي — الأصناف والأسعار المعروضة للتوضيح لحين اعتمادها من
              إدارة المطعم.
            </p>
          )}
          <div
            className={`menu-grid ${view === "list" ? "list-view" : ""}`}
            aria-live="polite"
          >
            {filtered.map((item, index) => (
              <button
                className="food-card"
                key={item.id}
                onClick={() => setSelected(item)}
                style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
              >
                <div className="card-image">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = "/images/falafel.jpg";
                    }}
                  />
                  {item.salePrice !== null && (
                    <span className="sale-badge">
                      <Flame size={13} /> وفّر{" "}
                      {Math.round((1 - item.salePrice / item.price) * 100)}٪
                    </span>
                  )}
                  <span className="card-category">
                    {categories.find((c) => c.id === item.category)?.name}
                  </span>
                  <span className="image-arrow">
                    <ArrowUpLeft size={19} />
                  </span>
                </div>
                <div className="card-body">
                  <div className="card-title">
                    <h3>{item.name}</h3>
                    <span className="vegetarian" title="من مطبخنا">
                      <Leaf size={15} />
                    </span>
                  </div>
                  <p>{item.description}</p>
                  <div className="card-bottom">
                    <span className="price">
                      {money(item.salePrice ?? item.price)}{" "}
                      <small>{currency}</small>
                      {item.salePrice !== null && (
                        <del>{money(item.price)}</del>
                      )}
                    </span>
                    <span className="details-link">
                      التفاصيل <ChevronLeft size={15} />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="empty-state">
              <Soup size={42} />
              <h3>ما لقينا صنف بهالاختيار</h3>
              <p>جرّب كلمة ثانية أو شوف باقي المنيو.</p>
              <button
                className="primary"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setOffers(false);
                }}
              >
                كل الأصناف
              </button>
            </div>
          )}
          <p className="menu-footnote">
            <ShieldCheck size={16} /> عندك حساسية من مكوّن معيّن؟ اسأل فريقنا قبل
            الطلب.
          </p>
        </section>
        <section className="story-section" id="story">
          <div className="container story-inner">
            <div className="story-art">
              <span>
                من جيل
                <br /> <em>لجيل.</em>
              </span>
              <div className="year-stamp">
                منذ<span>١٩٥٥</span>حكاية مستمرة
              </div>
              <span className="story-spark">✳</span>
            </div>
            <div className="story-copy">
              <div className="overline">حكايتنا بطعمها</div>
              <h2>
                في أكلات بتشبعك.
                <br />
                وفي أكلات <em>بترجّعك.</em>
              </h2>
              <p>
                ريحة الفلافل وهي طالعة سخنة، زيت الزيتون على وجه الحمّص، واللمة
                الحلوة عالطاولة. هاي تفاصيل صغيرة، بس إلنا هي كل الحكاية.
              </p>
              <p>
                من سنة ١٩٥٥، وعكيلة اسم مرتبط بالمأكولات الشعبية. وصفات بنحبّها،
                وطعم بنشارككم إياه… بكل محبة.
              </p>
              <div className="story-signature">
                أهلًا وسهلًا، البيت بيتكم <Heart size={18} />
              </div>
            </div>
          </div>
        </section>
        <section className="share-section container">
          <div>
            <span className="overline">اللقمة الحلوة بتتشارك</span>
            <h2>خلي المنيو دايمًا معك.</h2>
            <p>امسح الكود أو شارك الرابط مع اللي بتحبهم.</p>
          </div>
          <button className="primary dark-button" onClick={() => setQr(true)}>
            <QrCode size={21} /> كود المنيو <ArrowUpLeft size={18} />
          </button>
        </section>
      </main>
      <footer>
        <div className="container footer-top">
          <Link className="brand" href="#top">
            <img src="/logo.jpg" width="52" height="52" alt="عكيلة" />
            <span>
              عكيلة<small>سلسلة مطاعم عكيلة للمأكولات الشعبية</small>
            </span>
          </Link>
          <p>أصالة بالطعم، ومحبة بكل لقمة.</p>
          <a href="#top" className="back-top">
            لفوق <ArrowUpLeft size={18} />
          </a>
        </div>
        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} مطاعم عكيلة. جميع الحقوق محفوظة.
          </span>
          <Link href="/admin">
            إدارة المطعم <ShieldCheck size={13} />
          </Link>
        </div>
      </footer>
      <dialog
        ref={dialog}
        className="menu-dialog"
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        onClose={close}
        aria-label={qr ? "شارك منيو عكيلة" : selected?.name}
      >
        <button className="dialog-close" onClick={close} aria-label="إغلاق">
          <X size={21} />
        </button>
        {selected && (
          <>
            <img
              className="dialog-food"
              src={selected.image}
              alt={selected.name}
            />
            <div className="dialog-content">
              <span className="overline">
                {categories.find((c) => c.id === selected.category)?.name}
              </span>
              <h2>{selected.name}</h2>
              <p>{selected.description}</p>
              <div className="dialog-price">
                <span className="price">
                  {money(selected.salePrice ?? selected.price)}{" "}
                  <small>{currency}</small>
                </span>
                {selected.salePrice !== null && (
                  <>
                    <del>
                      {money(selected.price)} {currency}
                    </del>
                    <span className="offer-pill">عرض خاص</span>
                  </>
                )}
              </div>
              <p className="allergen-note">
                للاستفسار عن المكونات أو مسببات الحساسية، اسأل فريق المطعم قبل
                الطلب.
              </p>
            </div>
          </>
        )}
        {qr && (
          <div className="qr-content">
            <span className="overline">شارك الطعم</span>
            <h2>منيو عكيلة بين إيديك</h2>
            <p>امسح الكود بكاميرا تلفونك وافتح المنيو مباشرة.</p>
            {qrImage ? (
              <img
                className="qr-image"
                src={qrImage}
                alt="رمز QR لرابط منيو مطاعم عكيلة"
                width="250"
                height="250"
              />
            ) : (
              <p>جاري تحضير الكود…</p>
            )}
            <button className="primary" onClick={copyLink}>
              {copied ? <Check size={18} /> : <QrCode size={18} />}
              {copied ? "تم نسخ الرابط" : "انسخ رابط المنيو"}
            </button>
            {qrImage && (
              <a
                className="download-link"
                href={qrImage}
                download="akeela-menu-qr.png"
              >
                تنزيل الكود للطباعة
              </a>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
