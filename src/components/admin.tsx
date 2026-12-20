"use client";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ImageUpload from "./image-upload";
import {
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ExternalLink,
  Search,
  Utensils,
  Flame,
  Eye,
  X,
  QrCode,
} from "lucide-react";
import {
  categories,
  currency,
  money,
  itemSchema,
  type MenuItem,
} from "@/lib/menu";

const imageLibrary = ["sandwich", "hummus", "falafel", "foul", "fries", "tea"];
export default function Admin({ items }: { items: MenuItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);
  const [removing, setRemoving] = useState<MenuItem | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState("/images/falafel.jpg");
  const [onSale, setOnSale] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const deleteModal = useRef<HTMLDialogElement>(null);
  const current = editing && editing !== "new" ? editing : null;
  useEffect(() => {
    if (editing) modal.current?.showModal();
    else modal.current?.close();
  }, [editing]);
  useEffect(() => {
    if (removing) deleteModal.current?.showModal();
    else deleteModal.current?.close();
  }, [removing]);
  function edit(item: MenuItem | "new") {
    setError("");
    setImage(item === "new" ? "/images/falafel.jpg" : item.image);
    setOnSale(item !== "new" && item.salePrice !== null);
    setEditing(item);
  }
  async function mutate(url: string, method: string, body?: unknown) {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json();
    if (response.status === 401) {
      router.refresh();
      throw new Error("انتهت الجلسة. سجّل الدخول مجددًا.");
    }
    if (!response.ok) throw new Error(result.error || "تعذّر إتمام العملية");
    return result;
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const result = itemSchema.safeParse({
      name: data.get("name"),
      description: data.get("description"),
      category: data.get("category"),
      price: Number(data.get("price")),
      salePrice: onSale ? Number(data.get("salePrice")) : null,
      image,
      available: data.get("available") === "on",
    });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      await mutate(
        current ? `/api/items/${current.id}` : "/api/items",
        current ? "PATCH" : "POST",
        result.data,
      );
      setEditing(null);
      setMessage(
        current
          ? "تم تعديل الصنف. التغييرات ظاهرة في المنيو."
          : "تمت إضافة الصنف للمنيو.",
      );
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذّر الاتصال");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!removing) return;
    setBusy(true);
    setError("");
    try {
      await mutate(`/api/items/${removing.id}`, "DELETE");
      setRemoving(null);
      setMessage("تم حذف الصنف من المنيو.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذّر الاتصال");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    try {
      await mutate("/api/auth", "DELETE");
      router.refresh();
    } catch (e) {
      setMessage("");
      setError(e instanceof Error ? e.message : "تعذّر تسجيل الخروج");
    } finally {
      setBusy(false);
    }
  }
  const visible = items.filter((i) => i.name.includes(query));
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="container">
          <Link className="brand" href="/">
            <img src="/logo.jpg" width="46" height="46" alt="عكيلة" />
            <span>
              عكيلة<small>إدارة المنيو</small>
            </span>
          </Link>
          <div className="admin-header-actions">
            <Link href="/admin/qr">
              <QrCode size={16} /> كود المنيو
            </Link>
            <Link href="/" target="_blank">
              معاينة <ExternalLink size={14} />
            </Link>
            <button onClick={logout} disabled={busy} aria-label="تسجيل الخروج">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>
      <main className="container admin-content">
        <div className="admin-heading">
          <div>
            <h1>منيو المطعم</h1>
            <p>أضف لمستك، عدّل أسعارك، وخلّي منيو عكيلة دايمًا متجدّد.</p>
          </div>
          <button className="primary" onClick={() => edit("new")}>
            <Plus size={18} /> إضافة صنف
          </button>
        </div>
        <div className="admin-stats">
          <div className="admin-stat">
            <Utensils size={29} />
            <div>
              <strong>{items.length}</strong>
              <span>إجمالي الأصناف</span>
            </div>
          </div>
          <div className="admin-stat">
            <Eye size={29} />
            <div>
              <strong>{items.filter((i) => i.available).length}</strong>
              <span>أصناف متاحة</span>
            </div>
          </div>
          <div className="admin-stat">
            <Flame size={29} />
            <div>
              <strong>
                {items.filter((i) => i.salePrice !== null).length}
              </strong>
              <span>عروض مضافة</span>
            </div>
          </div>
        </div>
        {message && (
          <div className="admin-message" role="status">
            {message}
          </div>
        )}
        {error && !editing && !removing && (
          <div className="admin-message error" role="alert">
            {error}
          </div>
        )}
        <section className="admin-panel">
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              aria-label="ابحث في أصناف المطعم"
              placeholder="ابحث عن صنف لتعديله…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="admin-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>الصنف</th>
                  <th>القسم</th>
                  <th>السعر الأصلي</th>
                  <th>سعر العرض</th>
                  <th>الحالة</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <div className="table-name">
                        <img src={i.image} alt="" width="48" height="45" />
                        <strong>{i.name}</strong>
                      </div>
                    </td>
                    <td data-label="القسم">
                      {categories.find((c) => c.id === i.category)?.name}
                    </td>
                    <td data-label="السعر الأصلي">
                      {money(i.price)} {currency}
                    </td>
                    <td data-label="سعر العرض">
                      {i.salePrice === null
                        ? "—"
                        : `${money(i.salePrice)} ${currency}`}
                    </td>
                    <td data-label="الحالة">
                      <span
                        className={`status-chip ${i.available ? "" : "unavailable"}`}
                      >
                        {i.available ? "متاح" : "مخفي"}
                      </span>
                    </td>
                    <td data-label="الإجراءات">
                      <div className="table-actions">
                        <button
                          aria-label={`تعديل ${i.name}`}
                          onClick={() => edit(i)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="danger"
                          aria-label={`حذف ${i.name}`}
                          onClick={() => {
                            setError("");
                            setRemoving(i);
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visible.length === 0 && (
            <p className="admin-empty">
              {items.length
                ? "ما في نتائج للبحث."
                : "المنيو فاضي حاليًا. أضف أول صنف للمطعم."}
            </p>
          )}
        </section>
      </main>
      <dialog
        ref={modal}
        className="menu-dialog"
        onCancel={(e) => {
          if (busy || uploading) e.preventDefault();
          else setEditing(null);
        }}
        aria-label={current ? "تعديل صنف" : "إضافة صنف"}
      >
        <button
          className="dialog-close"
          disabled={busy || uploading}
          onClick={() => setEditing(null)}
          aria-label="إغلاق"
        >
          <X size={19} />
        </button>
        {editing && (
          <form
            key={current?.id || "new"}
            className="admin-form"
            onSubmit={save}
          >
            <h2>{current ? "تعديل الصنف" : "صنف جديد، طعم جديد."}</h2>
            {error && (
              <div className="admin-message error" role="alert">
                {error}
              </div>
            )}
            <label className="form-field">
              اسم الصنف
              <input
                name="name"
                required
                minLength={2}
                maxLength={100}
                defaultValue={current?.name}
                placeholder="مثلًا: حمّص بالطحينة"
              />
            </label>
            <label className="form-field">
              وصف الصنف
              <textarea
                name="description"
                maxLength={350}
                defaultValue={current?.description}
                placeholder="احكي شوي عن مكونات الصنف وطعمه…"
              />
            </label>
            <div className="form-row">
              <label className="form-field">
                القسم
                <select
                  name="category"
                  defaultValue={current?.category || "sandwiches"}
                >
                  {categories
                    .filter((c) => c.id !== "all")
                    .map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </label>
              <label className="form-field">
                السعر الأصلي ({currency})
                <input
                  name="price"
                  type="number"
                  required
                  min="0.01"
                  max="10000"
                  step="0.01"
                  defaultValue={current?.price}
                  inputMode="decimal"
                />
              </label>
            </div>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={onSale}
                onChange={(e) => setOnSale(e.target.checked)}
              />{" "}
              أضف عرضًا على هذا الصنف
            </label>
            {onSale && (
              <label className="form-field">
                السعر بعد العرض ({currency})
                <input
                  name="salePrice"
                  type="number"
                  required
                  min="0.01"
                  max="10000"
                  step="0.01"
                  defaultValue={current?.salePrice ?? ""}
                  inputMode="decimal"
                />
                <small>
                  لازم يكون أقل من السعر الأصلي. رح يظهر السعران معًا للزوار.
                </small>
              </label>
            )}
            <ImageUpload
              value={image}
              onChange={setImage}
              onBusyChange={setUploading}
              disabled={busy}
            />
            <details className="image-link-option">
              <summary>أو استخدم رابط صورة</summary>
              <label className="form-field">
                رابط صورة الصنف
                <input
                  name="image"
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  required
                  maxLength={1000}
                  dir="ltr"
                />
                <small>
                  ألصق رابط صورة يبدأ بـ https:// أو اختر من المكتبة أدناه.
                </small>
              </label>
            </details>
            <div className="image-options">
              {imageLibrary.map((name) => (
                <button
                  type="button"
                  key={name}
                  className={
                    image === `/images/${name}.jpg` ? "selected-image" : ""
                  }
                  onClick={() => setImage(`/images/${name}.jpg`)}
                  aria-label={`اختيار صورة ${name}`}
                >
                  <img
                    src={`/images/${name}.jpg`}
                    alt={name}
                    width="50"
                    height="45"
                  />
                </button>
              ))}
            </div>
            <label className="checkbox-field">
              <input
                name="available"
                type="checkbox"
                defaultChecked={current?.available ?? true}
              />{" "}
              إظهار الصنف في المنيو
            </label>
            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                disabled={busy || uploading}
                onClick={() => setEditing(null)}
              >
                إلغاء
              </button>
              <button
                className="primary"
                type="submit"
                disabled={busy || uploading}
              >
                {busy ? "جاري الحفظ…" : "حفظ الصنف"}
              </button>
            </div>
          </form>
        )}
      </dialog>
      <dialog
        ref={deleteModal}
        className="menu-dialog"
        onCancel={(e) => {
          if (busy) e.preventDefault();
          else setRemoving(null);
        }}
        aria-label="تأكيد حذف الصنف"
      >
        <div className="delete-confirm">
          <Trash2 size={35} color="#a66b56" />
          <h2>حذف {removing?.name}؟</h2>
          <p>
            رح ينحذف الصنف من المنيو نهائيًا. ممكن تخفيه من شاشة التعديل إذا بدك
            ترجّعه لاحقًا.
          </p>
          {error && (
            <div className="admin-message error" role="alert">
              {error}
            </div>
          )}
          <div className="form-actions">
            <button
              disabled={busy}
              className="secondary"
              onClick={() => setRemoving(null)}
            >
              إلغاء
            </button>
            <button disabled={busy} className="danger-button" onClick={remove}>
              {busy ? "جاري الحذف…" : "نعم، احذف الصنف"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
