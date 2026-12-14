import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw, RotateCw, X } from "lucide-react";
import { btnGhost } from "./ui";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function ImageCropDialog({ file, aspectRatio = 1, onCancel, onConfirm, uploading = false, progress = 0 }) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [natural, setNatural] = useState(null);
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState("");
  const [cropping, setCropping] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return undefined;
    const update = () => setStage({ width: node.clientWidth, height: node.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [previewUrl]);

  const normalizedRotation = ((rotation % 360) + 360) % 360;
  const rotatedWidth = normalizedRotation % 180 === 90 ? natural?.height : natural?.width;
  const rotatedHeight = normalizedRotation % 180 === 90 ? natural?.width : natural?.height;
  const baseScale = natural && stage.width && stage.height
    ? Math.max(stage.width / rotatedWidth, stage.height / rotatedHeight)
    : 0;
  const displayedScale = baseScale * zoom;
  useEffect(() => {
    if (!natural || !stage.width || !stage.height || !displayedScale) return;
    const rotatedW = normalizedRotation % 180 === 90 ? natural.height : natural.width;
    const rotatedH = normalizedRotation % 180 === 90 ? natural.width : natural.height;
    const maxX = Math.max(0, (rotatedW * displayedScale - stage.width) / 2);
    const maxY = Math.max(0, (rotatedH * displayedScale - stage.height) / 2);
    setOffset((current) => ({
      x: clamp(current.x, -maxX, maxX),
      y: clamp(current.y, -maxY, maxY),
    }));
  }, [natural, stage.width, stage.height, displayedScale, normalizedRotation]);

  const style = useMemo(() => {
    if (!natural || !displayedScale) return {};
    return {
      width: natural.width * displayedScale,
      height: natural.height * displayedScale,
      transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) rotate(${normalizedRotation}deg) scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})`,
    };
  }, [natural, displayedScale, offset, normalizedRotation, flipH, flipV]);

  const reset = () => {
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setOffset({ x: 0, y: 0 });
    setError("");
  };

  const rotate = (amount) => {
    setRotation((current) => (current + amount + 360) % 360);
    setOffset({ x: 0, y: 0 });
  };

  const moveCrop = (event) => {
    if (!dragRef.current || !natural || !stage.width || !stage.height) return;
    const rotatedW = normalizedRotation % 180 === 90 ? natural.height : natural.width;
    const rotatedH = normalizedRotation % 180 === 90 ? natural.width : natural.height;
    const maxX = Math.max(0, (rotatedW * displayedScale - stage.width) / 2);
    const maxY = Math.max(0, (rotatedH * displayedScale - stage.height) / 2);
    setOffset({
      x: clamp(dragRef.current.offsetX + event.clientX - dragRef.current.startX, -maxX, maxX),
      y: clamp(dragRef.current.offsetY + event.clientY - dragRef.current.startY, -maxY, maxY),
    });
  };

  const confirmCrop = async () => {
    if (!natural || !stage.width || !stage.height || cropping || uploading) return;
    setCropping(true);
    setError("");
    try {
      const image = new Image();
      image.src = previewUrl;
      await image.decode();

      const outputWidth = 1200;
      const outputHeight = Math.round(outputWidth / aspectRatio);
      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image crop nahi ho saka.");

      context.translate(outputWidth / 2 + offset.x * (outputWidth / stage.width), outputHeight / 2 + offset.y * (outputHeight / stage.height));
      context.rotate((normalizedRotation * Math.PI) / 180);
      context.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      const outputScale = displayedScale * (outputWidth / stage.width);
      context.scale(outputScale, outputScale);
      context.drawImage(image, -natural.width / 2, -natural.height / 2, natural.width, natural.height);

      const outputType = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Cropped image export nahi ho saka.")), outputType, 0.9);
      });
      const extension = outputType === "image/jpeg" ? "jpg" : "png";
      const baseName = file.name.replace(/\.[^.]+$/, "") || "public-image";
      await onConfirm(new File([blob], `${baseName}-cropped.${extension}`, { type: outputType }));
    } catch (err) {
      setError(err?.message || "Crop nahi ho saka. Dobara koshish karein.");
    } finally {
      setCropping(false);
    }
  };

  return createPortal((
    <div
      className="fixed inset-0 z-[10000] grid place-items-center overflow-y-auto bg-black/65 p-3 backdrop-blur-sm sm:p-4"
      onMouseDown={(event) => { if (event.target === event.currentTarget && !uploading) onCancel(); }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="crop-title" className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)]">
        <header className="flex items-center justify-between px-5 py-4 sm:px-7">
          <div>
            <h2 id="crop-title" className="text-sm font-extrabold tracking-[0.14em] text-[#26364d]">CROP &amp; EDIT</h2>
            <p className="mt-1 max-w-[65vw] truncate text-[11px] font-semibold text-[#8a9ab1]">{file.name}</p>
          </div>
          <button type="button" onClick={onCancel} disabled={uploading} aria-label="Close crop window" className="rounded-full p-2 text-[#53667f] hover:bg-[#f1f4f8] disabled:opacity-40"><X size={19}/></button>
        </header>

        <div className="bg-[#080b13] px-4 py-6 sm:px-8 sm:py-8">
          <div
            ref={stageRef}
            className="relative mx-auto max-h-[48vh] w-full max-w-[850px] touch-none cursor-grab overflow-hidden active:cursor-grabbing"
            style={{ aspectRatio, maxWidth: `min(100%, ${Math.max(28, 48 * aspectRatio)}vh)` }}
            onPointerDown={(event) => {
              if (!natural) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              dragRef.current = { startX: event.clientX, startY: event.clientY, offsetX: offset.x, offsetY: offset.y };
            }}
            onPointerMove={moveCrop}
            onPointerUp={() => { dragRef.current = null; }}
            onPointerCancel={() => { dragRef.current = null; }}
          >
            {previewUrl && <img
              src={previewUrl}
              alt="Crop preview"
              draggable="false"
              onLoad={(event) => setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
              style={style}
            />}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 border border-white/70">
              {[1, 2].map((line) => <span key={`v${line}`} className="absolute inset-y-0 border-l border-white/40" style={{ left: `${line * 33.333}%` }} />)}
              {[1, 2].map((line) => <span key={`h${line}`} className="absolute inset-x-0 border-t border-white/40" style={{ top: `${line * 33.333}%` }} />)}
            </div>
          </div>
        </div>

        <div className="space-y-4 bg-[#f6f8fb] px-5 py-4 sm:px-7">
          <label className="grid grid-cols-[48px_minmax(0,1fr)_40px] items-center gap-3 text-[10px] font-extrabold text-[#8a9ab1]">
            <span>ZOOM</span>
            <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} className="w-full accent-[#16b8d4]" />
            <span className="text-right">{zoom.toFixed(1)}x</span>
          </label>
          <label className="grid grid-cols-[48px_minmax(0,1fr)_40px] items-center gap-3 text-[10px] font-extrabold text-[#8a9ab1]">
            <span>ROTATE</span>
            <input type="range" min="0" max="270" step="90" value={normalizedRotation} onChange={(event) => { setRotation(Number(event.target.value)); setOffset({ x: 0, y: 0 }); }} className="w-full accent-[#16b8d4]" />
            <span className="text-right">{normalizedRotation}°</span>
          </label>
          <div className="flex flex-wrap items-center gap-1 border-t border-[#e4e9f0] pt-3">
            <button type="button" onClick={() => setFlipH((value) => !value)} className="rounded-lg px-3 py-2 text-[10px] font-extrabold text-[#8a9ab1] hover:bg-white">FLIP H</button>
            <button type="button" onClick={() => setFlipV((value) => !value)} className="rounded-lg px-3 py-2 text-[10px] font-extrabold text-[#8a9ab1] hover:bg-white">FLIP V</button>
            <span className="mx-1 h-6 border-l border-[#dbe2eb]" />
            <button type="button" onClick={() => rotate(-90)} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[10px] font-extrabold text-[#8a9ab1] hover:bg-white"><RotateCcw size={13}/> ROTATE L</button>
            <button type="button" onClick={() => rotate(90)} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[10px] font-extrabold text-[#8a9ab1] hover:bg-white"><RotateCw size={13}/> ROTATE R</button>
            <span className="mx-1 h-6 border-l border-[#dbe2eb]" />
            <button type="button" onClick={reset} className="rounded-lg px-3 py-2 text-[10px] font-extrabold text-rose-500 hover:bg-white">RESET</button>
          </div>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</p>}
          {uploading && <div className="h-1.5 overflow-hidden rounded-full bg-[#dfe6ee]"><div className="h-full bg-[#16b8d4] transition-all" style={{ width: `${progress}%` }}/></div>}
        </div>

        <footer className="flex flex-wrap justify-end gap-2 px-5 py-4 sm:px-7">
          <button type="button" onClick={onCancel} disabled={uploading || cropping} className={btnGhost}>Cancel</button>
          <button type="button" onClick={confirmCrop} disabled={!natural || cropping || uploading} className="inline-flex min-w-44 items-center justify-center rounded-xl bg-[#111827] px-5 py-2.5 text-xs font-extrabold tracking-wide text-white hover:bg-[#202c3c] disabled:cursor-not-allowed disabled:opacity-50">
            {uploading ? `Uploading ${progress}%` : cropping ? "Preparing crop..." : "Confirm crop"}
          </button>
        </footer>
      </section>
    </div>
  ), document.body);
}
