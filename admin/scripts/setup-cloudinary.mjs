// Cloudinary mein unsigned upload preset khud bana deta hai (image + video dono ke liye).
// Chalao:  npm run setup:cloudinary   (pehle .env mein CLOUDINARY_API_KEY / SECRET bharo)
import fs from "node:fs";

const env = {};
let raw;
try {
  raw = fs.readFileSync(new URL("../.env", import.meta.url), "utf8");
} catch {
  console.error("❌ admin/.env nahi mili. Pehle: cp .env.example .env");
  process.exit(1);
}
for (const line of raw.split(/\r?\n/)) {
  const i = line.indexOf("=");
  if (i > 0 && !line.trim().startsWith("#")) env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
}
const cloud = env.VITE_CLOUDINARY_CLOUD, name = env.VITE_CLOUDINARY_PRESET || "stc_unsigned";
const key = env.CLOUDINARY_API_KEY, secret = env.CLOUDINARY_API_SECRET;
if (!cloud || !key || !secret) {
  console.error("❌ .env mein VITE_CLOUDINARY_CLOUD, CLOUDINARY_API_KEY aur CLOUDINARY_API_SECRET bharo.");
  process.exit(1);
}

const base = `https://api.cloudinary.com/v1_1/${cloud}/upload_presets`;
const body = JSON.stringify({
  name, unsigned: true, unique_filename: true, overwrite: false,
  folder: "stc",
  disallow_public_id: true,
  allowed_formats: "jpg,jpeg,png,webp,gif,avif,mp4,webm,mov", // no svg: it can carry scripts
});
const call = (url, method) => fetch(url, {
  method, body,
  headers: { Authorization: "Basic " + Buffer.from(`${key}:${secret}`).toString("base64"), "Content-Type": "application/json" },
});

let res = await call(base, "POST");
let text = await res.text();
if (!res.ok && /exist/i.test(text)) { res = await call(`${base}/${name}`, "PUT"); text = await res.text(); }
if (!res.ok) { console.error("❌ Cloudinary error:", res.status, text); process.exit(1); }
console.log(`✅ Preset "${name}" ready (unsigned; stc folder; allowed formats set). File-size limits remain client-side because unsigned presets don't enforce a per-preset max. Ab .env se API KEY/SECRET wali lines mita do.`);
