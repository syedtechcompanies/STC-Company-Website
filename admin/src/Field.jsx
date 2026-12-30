import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Film, Link2, Plus, Trash2, UploadCloud, X } from "lucide-react";
import { ACCEPT, uploadFile } from "./cloudinary";
import { uploadEnded, uploadStarted } from "./guard";
import { thumbUrl, videoPoster } from "./lib/utils";

export const inputCls =
  "w-full px-4 py-3 border border-[#d9e5ec] rounded-2xl text-[15px] bg-white text-[#1b3440] placeholder:text-[#9db4bf] transition hover:border-[#b9d2de] focus:outline-none focus:ring-2 focus:ring-[#2d5a6f]/30 focus:border-[#2d5a6f]";

const MEDIA = ["image", "images", "video", "videos"];
const GROUPED = ["images", "videos", "repeater"];

/** Fields that take the full row of the 2-column form grid. One rule for every page. */
export const isWide = (f) => f.type === "textarea" || f.type === "repeater" || MEDIA.includes(f.type);

function Tags({ value, onChange, id }) {
  const [s, setS] = useState((value || []).join(", "));
  useEffect(() => {
    const joined = (value || []).join(", ");
    const typed = s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .join(", ");
    if (joined !== typed) setS(joined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const commit = (raw) =>
    onChange(
      raw
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    );
  return (
    <input
      id={id}
      className={inputCls}
      value={s}
      placeholder="comma laga kar likhein"
      onChange={(e) => {
        setS(e.target.value);
        if (!e.target.value.endsWith(",") && !e.target.value.endsWith(" ")) commit(e.target.value);
      }}
      onBlur={() => commit(s)}
    />
  );
}

// image / images / video / videos: drag-drop + progress + URL paste
function Media({ f, value, onChange, id }) {
  const multi = f.type.endsWith("s");
  const kind = f.type.startsWith("video") ? "video" : "image";
  const [pct, setPct] = useState(null);
  const [errs, setErrs] = useState([]);
  const [over, setOver] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [linkText, setLinkText] = useState("");
  const inputRef = useRef(null);
  // Uploads take seconds; always commit against the newest value/onChange, never a stale render.
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };
  const arr = multi ? (Array.isArray(value) ? value : []) : value ? [value] : [];
  const maxItems = Number.isFinite(f.maxItems) ? f.maxItems : Infinity;
  const remaining = Math.max(0, maxItems - arr.length);
  const atLimit = multi && remaining === 0;
  const busy = pct !== null;

  const pick = async (fileList) => {
    const files = [...(fileList || [])];
    if (!files.length || busy) return;
    setErrs([]);
    setPct(0);
    uploadStarted();
    const urls = [];
    const problems = [];
    try {
      for (const file of files.slice(0, multi ? Math.min(50, remaining) : 1)) {
        try {
          urls.push(await uploadFile(file, kind, setPct));
        } catch (err) {
          problems.push(`${file.name}: ${err.message}`);
        }
      }
    } finally {
      uploadEnded();
      setPct(null);
      if (inputRef.current) inputRef.current.value = "";
    }
    setErrs(problems);
    if (urls.length) {
      const { value: current, onChange: change } = latest.current;
      if (multi) change([...(Array.isArray(current) ? current : []), ...urls]);
      else change(urls[0]);
    }
  };

  const commit = (list) => onChange(multi ? list : list[0] || "");

  return (
    <div>
      {arr.length > 0 && (
        <div className="flex gap-3 flex-wrap mb-3">
          {arr.map((u, i) => (
            <div key={`${u}-${i}`} className="relative">
              {kind === "video" ? (
                <video src={u} poster={videoPoster(u, 320) || undefined} controls preload="none" className="w-64 h-40 object-cover rounded-xl bg-black block" />
              ) : (
                <img
                  src={f.fit === "contain" ? u : thumbUrl(u, 320)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={`w-64 h-40 rounded-xl block ${f.fit === "contain" ? "object-contain bg-white p-2" : "object-cover bg-[#e3eff5]"}`}
                />
              )}
              <button
                type="button"
                aria-label={`${kind === "video" ? "Video" : "Image"} ${i + 1} hatao`}
                title="Remove"
                onClick={() => commit(arr.filter((_, j) => j !== i))}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/90 text-[#1b3440] grid place-items-center shadow cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {(multi || arr.length === 0) && (
      <label
        className={`block border-2 border-dashed rounded-xl p-4 text-center cursor-pointer mb-2 transition-colors focus-within:ring-2 focus-within:ring-[#2d5a6f]/40 ${
          over ? "border-[#2d5a6f] bg-[#e3eff5] text-[#2d5a6f]" : "border-[#d9e5ec] bg-[#f4f8fa] text-[#4f6977] hover:border-[#2d5a6f]"
        } ${busy ? "opacity-80 cursor-progress" : ""} ${atLimit ? "opacity-50 cursor-not-allowed" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!atLimit) pick(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          multiple={multi}
          disabled={busy || atLimit}
          accept={ACCEPT[kind]}
          aria-label={`${f.label}: file chuno`}
          onChange={(e) => pick(e.target.files)}
        />
        {busy ? (
          <>
            <div className="h-2 bg-[#d9e5ec] rounded-full overflow-hidden mb-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <i className="block h-full bg-[#2d5a6f] transition-all" style={{ width: `${pct}%` }} />
            </div>
            <small>Uploading {pct}%</small>
          </>
        ) : (
          <span className="inline-flex items-center gap-2 font-medium text-sm">
            {kind === "video" ? <Film size={16} /> : <UploadCloud size={16} />}
            <span>
              {atLimit
                ? "Full ho gaya"
                : kind === "video"
                  ? arr.length ? "Change Video" : "Add Video"
                  : arr.length && !multi ? "Change Picture" : "Add Picture"}
            </span>
          </span>
        )}
      </label>
      )}
      {!multi && arr.length > 0 && (
        <label className="mb-2 inline-flex items-center justify-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-5 py-2.5 text-sm font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer">
          <input ref={inputRef} type="file" className="sr-only" disabled={busy} accept={ACCEPT[kind]} onChange={(e) => pick(e.target.files)} />
          {busy ? `Uploading ${pct}%` : kind === "video" ? "Change Video" : "Change Picture"}
        </label>
      )}
      {!multi && !showLink && (
        <button
          type="button"
          onClick={() => { setLinkText(value ?? ""); setShowLink(true); }}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d9e5ec] bg-white px-5 py-2.5 text-sm font-bold text-[#2d5a6f] shadow-sm transition hover:bg-[#e3eff5] active:scale-95 cursor-pointer"
        >
          <Link2 size={16} aria-hidden="true" /> Paste Link
        </button>
      )}
      {!multi && showLink && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            id={id}
            autoFocus
            className={`${inputCls} min-w-0 flex-1`}
            placeholder="https://..."
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onChange(linkText.trim()); setShowLink(false); } }}
          />
          <button
            type="button"
            onClick={() => { onChange(linkText.trim()); setShowLink(false); }}
            className="rounded-full bg-[#2d5a6f] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#214556] active:scale-95 cursor-pointer"
          >
            Use Link
          </button>
          <button
            type="button"
            onClick={() => setShowLink(false)}
            className="rounded-full border border-[#d9e5ec] bg-white px-4 py-2.5 text-sm font-bold text-[#4f6977] transition hover:bg-[#f4f8fa] active:scale-95 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
      {errs.length > 0 && (
        <ul role="alert" className="text-red-700 text-xs mt-1 list-disc pl-4">
          {errs.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Repeater({ f, value, onChange }) {
  const rows = Array.isArray(value) ? value : [];
  const latest = useRef({ rows, onChange });
  latest.current = { rows, onChange };
  const update = (fn) => latest.current.onChange(fn(latest.current.rows));
  const set = (i, k, v) => update((cur) => cur.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const move = (i, dir) =>
    update((cur) => {
      const j = i + dir;
      if (j < 0 || j >= cur.length) return cur;
      const next = [...cur];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} className="border border-dashed border-[#d9e5ec] bg-[#f4f8fa] rounded-xl p-4 mb-3">
          <div className="flex items-center justify-between mb-3 text-xs gap-2">
            <strong className="truncate text-sm">
              {Object.values(r || {}).find((v) => typeof v === "string" && v.trim()) || `${f.label} ${i + 1}`}
            </strong>
            <div className="flex items-center gap-1">
              <button type="button" aria-label="Upar karo" disabled={i === 0} onClick={() => move(i, -1)} className="p-2 rounded-full border border-[#d9e5ec] bg-white disabled:opacity-40 cursor-pointer">
                <ArrowUp size={13} />
              </button>
              <button type="button" aria-label="Neeche karo" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="p-2 rounded-full border border-[#d9e5ec] bg-white disabled:opacity-40 cursor-pointer">
                <ArrowDown size={13} />
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                onClick={() => update((cur) => cur.filter((_, j) => j !== i))}
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {f.fields.map((sf) => (
              <FieldRow key={sf.key} f={sf} nested value={r?.[sf.key]} onChange={(v) => set(i, sf.key, v)} />
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        className="flex w-full items-center justify-center gap-2 px-3 py-3 rounded-xl border-2 border-dashed border-[#d9e5ec] bg-white text-sm font-bold text-[#2d5a6f] hover:bg-[#f4f8fa] cursor-pointer"
        onClick={() => update((cur) => [...cur, {}])}
      >
        <Plus size={14} /> Add {f.label}
      </button>
    </div>
  );
}

export default function Field({ f, value, onChange, id }) {
  switch (f.type) {
    case "textarea":
      return <textarea id={id} rows={f.maxLength && f.maxLength <= 200 ? 2 : 4} maxLength={f.maxLength} className={inputCls} placeholder={f.placeholder} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return (
        <input
          id={id}
          type="number"
          inputMode="numeric"
          className={inputCls}
          placeholder={f.placeholder}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        />
      );
    case "select":
      return (
        <select id={id} className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose…</option>
          {(f.options || []).map((o) => {
            const option = typeof o === "string" ? { value: o, label: o } : o;
            return <option key={option.value} value={option.value}>{option.label}</option>;
          })}
        </select>
      );
    case "tags":
      return <Tags id={id} value={value} onChange={onChange} />;
    case "image":
    case "images":
    case "video":
    case "videos":
      return <Media f={f} id={id} value={value} onChange={onChange} />;
    case "repeater":
      return <Repeater f={f} value={value} onChange={onChange} />;
    default:
      return <input id={id} maxLength={f.maxLength} className={inputCls} placeholder={f.placeholder} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}

const labelCls = "block font-bold text-sm text-[#1b3440]";

/** Label + control with a real label association, required marker and character counter. */
export function FieldRow({ f, value, onChange, nested = false }) {
  const id = useId();
  const labelId = `${id}-label`;
  const grouped = GROUPED.includes(f.type);
  const wide = !nested && isWide(f);

  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <div className="flex items-baseline justify-between gap-2 mb-2">
        {grouped ? (
          <span id={labelId} className={labelCls}>
            {f.label}
            {f.required && <span aria-hidden="true" className="text-red-700"> *</span>}
          </span>
        ) : (
          <label htmlFor={id} className={labelCls}>
            {f.label}
            {f.required && <span aria-hidden="true" className="text-red-700"> *</span>}
          </label>
        )}
      </div>
      <div role={grouped ? "group" : undefined} aria-labelledby={grouped ? labelId : undefined}>
        <Field f={f} id={id} value={value} onChange={onChange} />
      </div>
    </div>
  );
}
