import { useEffect, useRef, useState } from "react";
import {
  Film,
  Image as ImageIcon,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { uploadFile } from "./cloudinary";

const inputCls =
  "w-full px-3 py-2.5 border border-[#d9e5ec] dark:border-[#253947] rounded-xl text-sm bg-[#f4f8fa] dark:bg-[#1c2d3a] text-[#1b3440] dark:text-[#e8f1f5] focus:outline-none focus:ring-2 focus:ring-[#2d5a6f]/30 focus:border-[#2d5a6f] focus:bg-white dark:focus:bg-[#16242f]";

function Tags({ value, onChange }) {
  const [s, setS] = useState((value || []).join(", "));
  useEffect(() => {
    const joined = (value || []).join(", ");
    if (
      joined !==
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
        .join(", ")
    )
      setS(joined);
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
      className={inputCls}
      value={s}
      placeholder="comma, separated"
      onChange={(e) => {
        setS(e.target.value);
        if (!e.target.value.endsWith(",") && !e.target.value.endsWith(" "))
          commit(e.target.value);
      }}
      onBlur={() => commit(s)}
    />
  );
}

// image / images / video / videos: drag-drop + progress + URL paste
function Media({ f, value, onChange }) {
  const multi = f.type.endsWith("s");
  const kind = f.type.startsWith("video") ? "video" : "image";
  const [pct, setPct] = useState(null);
  const [err, setErr] = useState("");
  const [over, setOver] = useState(false);
  const ref = useRef();
  const arr = multi ? value || [] : value ? [value] : [];
  const commit = (list) => onChange(multi ? list : list[0] || "");

  const pick = async (fileList) => {
    setErr("");
    const urls = [];
    for (const file of [...fileList].slice(0, multi ? 50 : 1)) {
      try {
        urls.push(await uploadFile(file, kind, setPct));
      } catch (e) {
        setErr(`${file.name}: ${e.message}`);
      }
    }
    setPct(null);
    if (ref.current) ref.current.value = "";
    if (urls.length) commit(multi ? [...arr, ...urls] : urls);
  };

  return (
    <div>
      {arr.length > 0 && (
        <div className="flex gap-2.5 flex-wrap mb-2.5">
          {arr.map((u, i) => (
            <div key={u + i} className="relative">
              {kind === "video" ? (
                <video
                  src={u}
                  controls
                  preload="metadata"
                  className="w-40 h-27 object-cover rounded-xl bg-black block"
                />
              ) : (
                <img
                  src={u}
                  alt=""
                  className="w-40 h-27 object-cover rounded-xl bg-black block"
                />
              )}
              <button
                type="button"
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

      <label
        className={`block border-2 border-dashed rounded-xl p-4 text-center cursor-pointer mb-2 transition-colors ${
          over
            ? "border-[#2d5a6f] bg-[#e3eff5] dark:bg-[#1d3545] text-[#2d5a6f] dark:text-[#4da3c4]"
            : "border-[#d9e5ec] dark:border-[#253947] bg-[#f4f8fa] dark:bg-[#1c2d3a] text-[#647d89] dark:text-[#8da6b4] hover:border-[#2d5a6f]"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          pick(e.dataTransfer.files);
        }}
      >
        <input
          ref={ref}
          type="file"
          hidden
          multiple={multi}
          accept={`${kind}/*`}
          onChange={(e) => pick(e.target.files)}
        />
        {pct !== null ? (
          <>
            <div className="h-2 bg-[#d9e5ec] dark:bg-[#253947] rounded-full overflow-hidden mb-1.5">
              <i
                className="block h-full bg-[#2d5a6f] transition-all"
                style={{ width: pct + "%" }}
              />
            </div>
            <small>Uploading {pct}%</small>
          </>
        ) : (
          <span className="inline-flex items-center gap-2 font-medium text-sm">
            {kind === "video" ? <Film size={16} /> : <UploadCloud size={16} />}
            <span>
              {kind === "video" ? "Video" : "Image"}
              {multi ? " (multiple)" : ""} chuno ya yahan drop karo
            </span>
          </span>
        )}
      </label>

      {!multi && (
        <div className="flex items-center gap-2 text-[#647d89]">
          <ImageIcon size={15} className="shrink-0" />
          <input
            className={inputCls}
            placeholder="ya image/video URL paste karo"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )}
      {err && (
        <small className="text-red-600 dark:text-red-400 block mt-1">
          {err}
        </small>
      )}
    </div>
  );
}

export default function Field({ f, value, onChange }) {
  switch (f.type) {
    case "textarea":
      return (
        <textarea
          rows={4}
          className={inputCls}
          placeholder={f.placeholder}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "number":
      return (
        <input
          type="number"
          className={inputCls}
          placeholder={f.placeholder}
          value={value ?? ""}
          onChange={(e) =>
            onChange(e.target.value === "" ? "" : Number(e.target.value))
          }
        />
      );
    case "select":
      return (
        <select
          className={inputCls}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Select {f.label}…</option>
          {(f.options || []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    case "tags":
      return <Tags value={value} onChange={onChange} />;
    case "image":
    case "images":
    case "video":
    case "videos":
      return <Media f={f} value={value} onChange={onChange} />;
    case "repeater": {
      const rows = value || [];
      const set = (i, k, v) =>
        onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
      return (
        <div>
          {rows.map((r, i) => (
            <div
              key={i}
              className="border border-dashed border-[#d9e5ec] dark:border-[#253947] bg-[#f4f8fa] dark:bg-[#1c2d3a] rounded-xl p-3.5 mb-2.5"
            >
              <div className="flex items-center justify-between mb-2.5 text-xs">
                <strong>
                  {f.label} #{i + 1}
                </strong>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 cursor-pointer"
                  onClick={() => onChange(rows.filter((_, j) => j !== i))}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {f.fields.map((sf) => (
                  <div key={sf.key}>
                    <span className="block font-semibold mb-1 text-xs">
                      {sf.label}
                    </span>
                    <Field
                      f={sf}
                      value={r[sf.key]}
                      onChange={(v) => set(i, sf.key, v)}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d9e5ec] dark:border-[#253947] bg-white dark:bg-[#1c2d3a] text-xs font-semibold hover:bg-[#f4f8fa] cursor-pointer"
            onClick={() => onChange([...rows, {}])}
          >
            <Plus size={14} /> Add {f.label}
          </button>
        </div>
      );
    }
    default:
      return (
        <input
          className={inputCls}
          placeholder={f.placeholder}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}
