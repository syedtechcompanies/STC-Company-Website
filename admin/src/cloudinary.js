// Image + Video upload (unsigned preset). Bade videos chunks mein jate hain, progress milta hai.
const e = import.meta.env;
const MB = 1024 * 1024;
export const LIMITS = { image: 10 * MB, video: 100 * MB }; // Cloudinary free plan ki hadd; plan upgrade par badha lo
const CHUNK = 20 * MB;

const post = (url, fd, headers, onSent) => new Promise((resolve, reject) => {
  const x = new XMLHttpRequest();
  x.open("POST", url);
  Object.entries(headers).forEach(([k, v]) => x.setRequestHeader(k, v));
  x.upload.onprogress = (ev) => ev.lengthComputable && onSent(ev.loaded);
  x.onload = () => {
    let d = {}; try { d = JSON.parse(x.responseText); } catch { /* ignore */ }
    x.status < 300 ? resolve(d) : reject(new Error(d.error?.message || `Upload failed (${x.status})`));
  };
  x.onerror = () => reject(new Error("Network error"));
  x.send(fd);
});

export async function uploadFile(file, kind, onProgress = () => {}) {
  if (!e.VITE_CLOUDINARY_CLOUD || !e.VITE_CLOUDINARY_PRESET) throw new Error(".env mein Cloudinary keys bharo");
  if (!file.type.startsWith(kind + "/")) throw new Error(`yahan sirf ${kind} file chalti hai`);
  if (file.size > LIMITS[kind]) throw new Error(`file badi hai (max ${LIMITS[kind] / MB}MB)`);

  const url = `https://api.cloudinary.com/v1_1/${e.VITE_CLOUDINARY_CLOUD}/${kind}/upload`;
  const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  let data;
  for (let start = 0; start < file.size; start += CHUNK) {
    const end = Math.min(start + CHUNK, file.size);
    const fd = new FormData();
    fd.append("file", file.slice(start, end), file.name);
    fd.append("upload_preset", e.VITE_CLOUDINARY_PRESET);
    fd.append("folder", `stc/${kind}s`);
    const headers = file.size > CHUNK
      ? { "X-Unique-Upload-Id": id, "Content-Range": `bytes ${start}-${end - 1}/${file.size}` } : {};
    data = await post(url, fd, headers, (sent) => onProgress(Math.min(100, Math.round(((start + sent) / file.size) * 100))));
  }
  let u = data.secure_url;
  u = kind === "image"
    ? u.replace("/upload/", "/upload/f_auto,q_auto/").replace(/\.(jpe?g|png|webp)$/i, "") // auto webp/avif
    : u.replace("/upload/", "/upload/q_auto/");
  return u;
}
