import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { collection, doc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { CheckCircle2, ImagePlus, RefreshCw, Save } from "lucide-react";
import { PUBLIC_IMAGE_SLOTS } from "../../../src/constants/publicImageSlots.js";
import { db } from "../firebase";
import { uploadFile, LIMITS, TYPES } from "../cloudinary";
import { uploadEnded, uploadStarted, useDirtyGuard } from "../guard";
import { friendlyError } from "../lib/utils";
import { getCachedCollection, setCachedCollection } from "../lib/cache";
import { ErrorCard, LoadingCard, Toast, btnPrimary, cardCls, muted, useFlash } from "../ui";
import ImageCropDialog from "../ImageCropDialog";

const isSavedValue = (saved, slot) => Object.prototype.hasOwnProperty.call(saved, slot.id)
  ? (saved[slot.id] || slot.path)
  : slot.path;
const imageGroups = ["Branding", "Homepage Icons", "Technology Strip", "About Photos"].map((name) => ({
  name,
  slots: PUBLIC_IMAGE_SLOTS.filter((slot) => slot.group === name),
})).filter((group) => group.slots.length);
const publicImageTypes = [...TYPES.image, "image/svg+xml"];

export default function PublicImagesAdmin() {
  const [msg, flash] = useFlash();
  const cached = getCachedCollection("publicImages");
  const [saved, setSaved] = useState(() => Object.fromEntries((cached || []).map((row) => [row.id, row.url || ""])));
  const [draft, setDraft] = useState(() => Object.fromEntries(PUBLIC_IMAGE_SLOTS.map((slot) => [slot.id, cached?.find((row) => row.id === slot.id)?.url || slot.path])));
  const [loading, setLoading] = useState(cached === undefined);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");
  const [uploadingId, setUploadingId] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const fileInputRef = useRef(null);
  const selectedSlotRef = useRef(null);

  const load = useCallback(async () => {
    if (!db) {
      setLoading(false);
      setError("Firebase connect nahi hai; images save karne ke liye admin/.env configure karein.");
      return;
    }
    setError("");
    setLoading(getCachedCollection("publicImages") === undefined);
    try {
      const snapshot = await getDocs(collection(db, "publicImages"));
      const rows = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      const byId = Object.fromEntries(rows.map((row) => [row.id, row.url || ""]));
      setCachedCollection("publicImages", rows);
      setSaved(byId);
      setDraft(Object.fromEntries(PUBLIC_IMAGE_SLOTS.map((slot) => [slot.id, byId[slot.id] || slot.path])));
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const changedCount = useMemo(
    () => PUBLIC_IMAGE_SLOTS.filter((slot) => draft[slot.id] !== isSavedValue(saved, slot)).length,
    [draft, saved],
  );
  useDirtyGuard(changedCount > 0);

  const selectFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const slot = selectedSlotRef.current;
    if (!slot) return;
    const isSvg = file.type === "image/svg+xml" || (!file.type && /\.svg$/i.test(file.name));
    if (!TYPES.image.includes(file.type) && !isSvg) return flash("JPG, PNG, WebP, GIF, AVIF ya SVG icon select karein.", "error");
    if (file.size > LIMITS.image) return flash("Image 10MB se choti honi chahiye.", "error");
    setSelectedSlot(slot);
    setSelectedImage(file);
  };

  const uploadCroppedImage = async (croppedFile) => {
    const slot = selectedSlotRef.current;
    if (!slot || !db || uploadingId) throw new Error("Firebase upload abhi available nahi.");
    setUploadingId(slot.id);
    setUploadProgress(0);
    uploadStarted();
    try {
      const url = await uploadFile(croppedFile, "image", setUploadProgress);
      setDraft((current) => ({ ...current, [slot.id]: url }));
      setSelectedImage(null);
      setSelectedSlot(null);
      selectedSlotRef.current = null;
      flash(`${slot.name} crop ho gayi. Website par apply karne ke liye Save dabayein.`);
    } catch (err) {
      throw new Error(`${slot.name} upload nahi hui: ${err.message}`);
    } finally {
      uploadEnded();
      setUploadingId("");
      setUploadProgress(0);
    }
  };

  const saveImage = async (slot) => {
    if (!db || savingId || uploadingId) return;
    const url = String(draft[slot.id] || "").trim();
    if (!/^(https?:\/\/|\/)/i.test(url)) return flash("Image URL https:// ya / se shuru hona chahiye.", "error");
    setSavingId(slot.id);
    try {
      await setDoc(doc(db, "publicImages", slot.id), {
        name: slot.name,
        url,
        fallback: slot.path,
        aspectRatio: slot.aspectRatio || 1,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      setSaved((current) => ({ ...current, [slot.id]: url }));
      setCachedCollection("publicImages", [
        ...(getCachedCollection("publicImages") || []).filter((row) => row.id !== slot.id),
        { id: slot.id, name: slot.name, url, fallback: slot.path, aspectRatio: slot.aspectRatio || 1 },
      ]);
      flash(`${slot.name} save ho gayi.`);
    } catch (err) {
      flash(`Save nahi ho saka: ${friendlyError(err)}`, "error");
    } finally {
      setSavingId("");
    }
  };

  if (loading) return <LoadingCard />;
  if (error) return <ErrorCard message={error} onRetry={load} />;

  return (
    <div className="flex flex-col gap-4">
      <section className={`${cardCls} flex flex-wrap items-center justify-between gap-3 p-5`}>
        <div>
          <h2 className="text-base font-bold">Public Images</h2>
          <p className={`mt-1 text-xs ${muted}`}>Image choose karke crop karein, phir us card ka Save button dabayein.</p>
          <p className={`mt-1 text-xs ${muted}`}>{changedCount ? `${changedCount} unsaved image${changedCount === 1 ? "" : "s"}` : "All images saved"}</p>
        </div>
        <button type="button" onClick={load} disabled={!!savingId || !!uploadingId} className="inline-flex items-center gap-1.5 rounded-xl border border-[#d9e5ec] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#f4f8fa] disabled:opacity-50"><RefreshCw size={15}/> Reload</button>
      </section>

      {imageGroups.map((group) => <section key={group.name} className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3 px-1">
          <div>
            <h3 className="text-base font-bold text-[#1b3440]">{group.name}</h3>
            {group.name === "Technology Strip" && <p className={`mt-1 text-xs ${muted}`}>Website ke “Built with the right technology” marquee ke tamam logos yahan se edit hote hain.</p>}
          </div>
          <span className={`text-xs ${muted}`}>{group.slots.length} image{group.slots.length === 1 ? "" : "s"}</span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {group.slots.map((slot) => {
          const value = draft[slot.id] ?? slot.path;
          const isDirty = value !== isSavedValue(saved, slot);
          const isStored = Object.prototype.hasOwnProperty.call(saved, slot.id);
          const ratio = slot.aspectRatio || 1;
          return (
            <article key={slot.id} className={`${cardCls} flex flex-col gap-3 p-4`}>
              <div className="overflow-hidden rounded-xl bg-[#f4f8fa]" style={{ aspectRatio: ratio, backgroundColor: slot.previewBg }}>
                {value ? <img
                  src={value}
                  alt={slot.name}
                  loading="lazy"
                  className={`h-full w-full ${slot.fit === "contain" ? "object-contain p-5" : "object-cover"}`}
                  onError={(event) => { event.currentTarget.style.opacity = "0.35"; }}
                /> : <div className="grid h-full place-items-center text-sm text-[#81939c]">No image</div>}
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#1b3440]">{slot.name}</h3>
                  <p className={`mt-1 text-xs ${muted}`}>Aspect ratio {ratio.toFixed(2)}:1</p>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${isDirty ? "text-amber-700" : isStored ? "text-emerald-700" : "text-[#4f6977]"}`}>
                  <CheckCircle2 size={14}/>{isDirty ? "Unsaved" : isStored ? "Updated" : "Default"}
                </span>
              </div>
              <p className={`-mt-2 text-xs ${muted}`}>{slot.usage}</p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => { selectedSlotRef.current = slot; fileInputRef.current?.click(); }}
                  disabled={!!savingId || !!uploadingId}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d9e5ec] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1b3440] hover:bg-[#f4f8fa] disabled:opacity-50"
                >
                  <ImagePlus size={17}/> Choose and crop
                </button>
                <button type="button" onClick={() => saveImage(slot)} disabled={!isDirty || !!savingId || !!uploadingId} className={`${btnPrimary} min-w-24`}>
                  <Save size={15}/>{savingId === slot.id ? "Saving..." : "Save"}
                </button>
              </div>

              <details className="text-xs text-[#4f6977]">
                <summary className="w-fit cursor-pointer select-none">Paste image URL</summary>
                <input
                  type="url"
                  value={value}
                  aria-label={`${slot.name}: image URL`}
                  placeholder="https://..."
                  onChange={(event) => setDraft((current) => ({ ...current, [slot.id]: event.target.value }))}
                  className="mt-2 w-full rounded-xl border border-[#d9e5ec] bg-[#f4f8fa] px-3 py-2 text-sm text-[#1b3440] outline-none focus:border-[#2d5a6f]"
                />
              </details>
            </article>
          );
        })}
        </div>
      </section>)}

      <input
        ref={fileInputRef}
        type="file"
        accept={publicImageTypes.join(",")}
        className="sr-only"
        aria-label={`${selectedSlot?.name || "Public image"}: image select karein`}
        onChange={selectFile}
      />
      {selectedImage && selectedSlot && <ImageCropDialog
        key={`${selectedSlot.id}-${selectedImage.name}-${selectedImage.size}`}
        file={selectedImage}
        aspectRatio={selectedSlot.aspectRatio || 1}
        uploading={uploadingId === selectedSlot.id}
        progress={uploadProgress}
        onCancel={() => {
          if (!uploadingId) {
            setSelectedImage(null);
            setSelectedSlot(null);
            selectedSlotRef.current = null;
          }
        }}
        onConfirm={uploadCroppedImage}
      />}
      <Toast msg={msg} />
    </div>
  );
}
