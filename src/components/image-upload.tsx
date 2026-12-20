"use client";
import { useRef, useState } from "react";
import { Camera, Check, LoaderCircle, UploadCloud } from "lucide-react";
import "./image-upload.css";
export default function ImageUpload({
  value,
  onChange,
  onBusyChange,
  disabled,
}: {
  value: string;
  onChange: (url: string) => void;
  onBusyChange: (busy: boolean) => void;
  disabled: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploaded, setUploaded] = useState(false);
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    setUploaded(false);
    if (file.size > 4 * 1024 * 1024) {
      setError("الصورة أكبر من ٤ ميغابايت. اختر صورة أصغر.");
      return;
    }
    setUploading(true);
    onBusyChange(true);
    try {
      const form = new FormData();
      form.set("image", file);
      const response = await fetch("/api/images", {
        method: "POST",
        body: form,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذّر رفع الصورة");
      onChange(result.url);
      setUploaded(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تحقق من الاتصال وحاول مجددًا.");
    } finally {
      setUploading(false);
      onBusyChange(false);
      if (input.current) input.current.value = "";
    }
  }
  return (
    <div className="image-upload-field">
      <span className="upload-label">صورة الصنف</span>
      <div className={`upload-zone ${uploading ? "is-uploading" : ""}`}>
        <div className="upload-preview">
          <img src={value} alt="معاينة صورة الصنف" width="104" height="104" />
          {uploading && (
            <span>
              <LoaderCircle size={27} className="upload-spinner" />
            </span>
          )}
        </div>
        <div>
          <input
            ref={input}
            id="dish-photo"
            className="upload-native"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            aria-label="رفع صورة الصنف من الجهاز"
            disabled={disabled || uploading}
            onChange={(e) => upload(e.target.files?.[0])}
          />
          <label
            htmlFor="dish-photo"
            className={`upload-button ${disabled || uploading ? "disabled" : ""}`}
          >
            {uploading ? (
              <LoaderCircle size={17} className="upload-spinner" />
            ) : (
              <UploadCloud size={18} />
            )}
            {uploading ? "جاري رفع الصورة…" : "ارفع صورة من جهازك"}
          </label>
          <small>
            من الهاتف أو الكمبيوتر
            <br />
            JPG، PNG، WebP أو AVIF · حتى ٤MB
          </small>
        </div>
      </div>
      {uploaded && (
        <p className="upload-success" role="status">
          <Check size={14} /> الصورة جاهزة. اضغط حفظ الصنف لاعتمادها.
        </p>
      )}
      {error && (
        <p className="upload-error" role="alert">
          <Camera size={15} /> {error}
        </p>
      )}
    </div>
  );
}
