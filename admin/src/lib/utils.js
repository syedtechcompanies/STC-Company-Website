// Pure helpers: no React, no Firebase. Unit-tested with `npm test` (node --test).

export const ORDER_FALLBACK = 999;

/** "" / null / undefined / NaN -> null, otherwise a finite number. */
export function normalizeOrder(v) {
  if (v === "" || v === null || v === undefined) return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

const orderOf = (row) => normalizeOrder(row?.order) ?? ORDER_FALLBACK;
const createdOf = (row) => row?.createdAt?.seconds || 0;

/** Order ascending (blank order goes last), then newest first. */
export const sortRows = (a, b) => orderOf(a) - orderOf(b) || createdOf(b) - createdOf(a);

export function slugify(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export const isSlug = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(s));

export function isHttpUrl(v) {
  try {
    const u = new URL(String(v).trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/** CTA style link: absolute http(s), site-relative path, #anchor, mailto: or tel:. Never javascript:. */
export function isLinkTarget(v) {
  const s = String(v).trim();
  return isHttpUrl(s) || /^\/(?!\/)/.test(s) || /^#[\w-]*$/.test(s) || /^(mailto|tel):[^\s]+$/i.test(s);
}

export function isGoogleMapsEmbed(v) {
  try {
    const u = new URL(String(v).trim());
    return u.protocol === "https:" && u.hostname === "www.google.com" &&
      (u.pathname.startsWith("/maps/embed") || (u.pathname === "/maps" && u.searchParams.get("output") === "embed"));
  } catch {
    return false;
  }
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
export const isPhone = (v) => /^[+()\d][\d\s().-]{5,24}$/.test(String(v).trim());

/** Only return URLs that are safe to put in href/src. */
export const safeUrl = (v) => (typeof v === "string" && isHttpUrl(v) ? v.trim() : "");

const isPlain = (x) => x !== null && typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype;

function isBlank(x) {
  if (x === null || x === undefined) return true;
  if (typeof x === "string") return x.trim() === "";
  if (isPlain(x)) return Object.values(x).every(isBlank);
  return false;
}

/**
 * Trim strings, drop undefined keys and completely empty array rows.
 * Class instances (Firestore Timestamp / FieldValue) pass through untouched.
 */
export function cleanValue(v) {
  if (typeof v === "string") return v.trim();
  if (Array.isArray(v)) return v.map(cleanValue).filter((x) => !isBlank(x));
  if (isPlain(v)) {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      if (val !== undefined) out[k] = cleanValue(val);
    }
    return out;
  }
  return v;
}

const MEDIA_TYPES = new Set(["image", "images", "video", "videos"]);
const isLocalMediaPath = (value) => /^\/(?!\/)[^\s]*$/.test(String(value).trim());

/**
 * Returns the first problem as a user-facing message, or "" when everything is fine.
 * Field flags: required, maxLength, url ("http" | "link"), email, phone, maps, slug.
 */
export function validateFields(fields, data, prefix = "") {
  for (const f of fields) {
    const v = data?.[f.key];
    const label = `${prefix}${f.label}`;
    const blank = isBlank(v) || (Array.isArray(v) && v.length === 0);

    if (f.required && blank) return `${label} zaroori hai`;
    if (blank) continue;

    if (f.type === "repeater") {
      if (Number.isFinite(f.maxItems) && v.length > f.maxItems) {
        return `${label}: maximum ${f.maxItems} items se zyada nahi ho sakte`;
      }
      for (let i = 0; i < v.length; i += 1) {
        const err = validateFields(f.fields, v[i] || {}, `${f.label} #${i + 1} › `);
        if (err) return err;
      }
      continue;
    }

    const items = Array.isArray(v) ? v : [v];
    for (const item of items) {
      if (typeof item !== "string") continue;
      const s = item.trim();
      if (!s) continue;
      if (f.maxLength && s.length > f.maxLength) return `${label}: ${f.maxLength} characters se zyada nahi ho sakta`;
      if (MEDIA_TYPES.has(f.type) && !isHttpUrl(s) && !isLocalMediaPath(s)) return `${label}: https:// image URL ya /assets/image.png jaisa local path do`;
      if (f.url === "http" && !isHttpUrl(s)) return `${label}: http:// ya https:// se shuru hona chahiye`;
      if (f.url === "link" && !isLinkTarget(s)) return `${label}: https://..., /page ya #section wala link do`;
      if (f.email && !isEmail(s)) return `${label}: sahi email likhein`;
      if (f.phone && !isPhone(s)) return `${label}: sahi phone number likhein`;
      if (f.maps && !isGoogleMapsEmbed(s)) return `${label}: Google Maps ka embed link (https://www.google.com/maps/embed...) do`;
      if (f.slug && !isSlug(s)) return `${label}: sirf small letters, numbers aur "-" use karein`;
    }
  }
  return "";
}

/** Short, human readable Firebase error. */
export function friendlyError(err) {
  const code = String(err?.code || "");
  if (code.includes("permission-denied")) return "Permission nahi mili. Dobara login karein ya Firestore rules check karein.";
  if (code.includes("unauthenticated")) return "Login expire ho gaya. Dobara login karein.";
  if (code.includes("unavailable") || code.includes("network")) return "Firebase se connection nahi ho paya. Internet check karke dobara koshish karein.";
  if (code.includes("resource-exhausted")) return "Firebase quota khatam ho gaya hai. Thori der baad try karein.";
  if (code.includes("failed-precondition")) return `Firestore setting ya index missing hai. ${err?.message || ""}`.trim();
  return err?.message || "Kuch ghalat ho gaya.";
}

const isCloudinary = (url) => typeof url === "string" && /^https:\/\/res\.cloudinary\.com\//.test(url);

/** Small square thumbnail for Cloudinary images (list views); other URLs are returned unchanged. */
export function thumbUrl(url, size = 120) {
  if (!isCloudinary(url) || !url.includes("/image/upload/")) return url;
  return url.replace("/image/upload/", `/image/upload/c_fill,w_${size},h_${size}/`);
}

/** JPG poster of a Cloudinary video, or "" for any other URL. */
export function videoPoster(url, size = 160) {
  if (!isCloudinary(url) || !url.includes("/video/upload/")) return "";
  return url
    .replace("/video/upload/", `/video/upload/so_0,c_fill,w_${size},h_${size}/`)
    .replace(/\.(mp4|webm|mov)(\?.*)?$/i, ".jpg");
}
