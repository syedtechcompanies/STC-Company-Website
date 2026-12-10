// Image + Video upload (unsigned preset). Bade videos chunks mein jate hain, progress milta hai.
const e = import.meta.env;
const MB = 1024 * 1024;
export const LIMITS = { image: 10 * MB, video: 100 * MB }; // Client-side only; unsigned presets can't enforce byte limits.

// Same formats the preset allows (scripts/setup-cloudinary.mjs). SVG is left out on purpose.
export const TYPES = {
  image: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"],
  video: ["video/mp4", "video/webm", "video/quicktime"],
};
const EXT = { image: /\.(jpe?g|png|webp|gif|avif)$/i, video: /\.(mp4|webm|mov)$/i };
export const ACCEPT = { image: TYPES.image.join(","), video: TYPES.video.join(",") };

const CHUNK = 20 * MB; // Cloudinary needs >= 5MB per chunk, except the last one
const RETRIES = 2;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const fail = (message, retryable = false) => Object.assign(new Error(message), { retryable });

// needUrl: only the last response has secure_url. Intermediate chunk responses do not.
const post = (url, fd, headers, onSent, needUrl) =>
  new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("POST", url);
    x.timeout = 10 * 60 * 1000;
    Object.entries(headers).forEach(([k, v]) => x.setRequestHeader(k, v));
    x.upload.onprogress = (ev) => ev.lengthComputable && onSent(ev.loaded);
    x.onload = () => {
      let data = null;
      try {
        data = JSON.parse(x.responseText);
      } catch {
        data = null;
      }
      if (x.status < 200 || x.status >= 300) {
        reject(fail(data?.error?.message || `Upload failed (${x.status})`, x.status >= 500 || x.status === 429));
        return;
      }
      if (needUrl && (typeof data?.secure_url !== "string" || !data.secure_url)) {
        reject(fail("Upload failed: Cloudinary ne URL wapas nahi diya"));
        return;
      }
      resolve(data);
    };
    x.onerror = () => reject(fail("Network error", true));
    x.ontimeout = () => reject(fail("Upload time out ho gaya", true));
    x.onabort = () => reject(fail("Upload cancelled"));
    x.send(fd);
  });

async function postWithRetry(...args) {
  let last;
  for (let i = 0; i <= RETRIES; i += 1) {
    try {
      return await post(...args);
    } catch (err) {
      last = err;
      if (!err.retryable) break;
      await wait(800 * (i + 1));
    }
  }
  throw last;
}

export async function uploadFile(file, kind, onProgress = () => {}) {
  if (!file || !Number.isFinite(file.size) || file.size <= 0) {
    throw new Error("Khali file upload nahi ho sakti");
  }
  if (!e.VITE_CLOUDINARY_CLOUD || !e.VITE_CLOUDINARY_PRESET) throw new Error(".env mein Cloudinary keys bharo");
  const typeOk = TYPES[kind].includes(file.type) || (!file.type && EXT[kind].test(file.name));
  if (!typeOk) {
    throw new Error(kind === "image" ? "sirf JPG, PNG, WebP, GIF ya AVIF image chalti hai" : "sirf MP4, WebM ya MOV video chalti hai");
  }
  if (file.size > LIMITS[kind]) throw new Error(`file badi hai (max ${LIMITS[kind] / MB}MB)`);

  const url = `https://api.cloudinary.com/v1_1/${e.VITE_CLOUDINARY_CLOUD}/${kind}/upload`;
  const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  let data;
  for (let start = 0; start < file.size; start += CHUNK) {
    const end = Math.min(start + CHUNK, file.size);
    const isLast = end >= file.size;
    const fd = new FormData();
    fd.append("file", file.slice(start, end), file.name);
    fd.append("upload_preset", e.VITE_CLOUDINARY_PRESET);
    const headers =
      file.size > CHUNK
        ? { "X-Unique-Upload-Id": id, "Content-Range": `bytes ${start}-${end - 1}/${file.size}` }
        : {};
    data = await postWithRetry(
      url,
      fd,
      headers,
      (sent) => onProgress(Math.min(100, Math.round(((start + sent) / file.size) * 100))),
      isLast,
    );
  }
  onProgress(100);
  let u = data.secure_url;
  u =
    kind === "image"
      ? u.replace("/upload/", "/upload/f_auto,q_auto/").replace(/\.(jpe?g|png|webp)$/i, "") // auto webp/avif
      : u.replace("/upload/", "/upload/q_auto/");
  return u;
}
