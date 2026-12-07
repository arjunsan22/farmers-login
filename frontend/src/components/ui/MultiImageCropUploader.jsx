import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Crop,
  ImagePlus,
  RotateCw,
  RotateCcw,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const ASPECT_OPTIONS = [
  { id: '1:1', label: '1:1 Square', frameW: 280, frameH: 280, outW: 800, outH: 800 },
  { id: '4:3', label: '4:3 Landscape', frameW: 320, frameH: 240, outW: 960, outH: 720 },
  { id: '3:4', label: '3:4 Portrait', frameW: 240, frameH: 320, outW: 720, outH: 960 },
  { id: '16:9', label: '16:9 Wide', frameW: 336, frameH: 189, outW: 1024, outH: 576 },
];

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

const ImageCropModal = ({
  file,
  queueIndex,
  queueTotal,
  onApply,
  onKeepOriginal,
  onSkipAll,
  onCancel,
}) => {
  const [imgSrc, setImgSrc] = useState('');
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [aspectId, setAspectId] = useState('1:1');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [applying, setApplying] = useState(false);

  const imgRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const aspect = useMemo(
    () => ASPECT_OPTIONS.find((a) => a.id === aspectId) || ASPECT_OPTIONS[0],
    [aspectId]
  );

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const baseScale = useMemo(() => {
    if (!naturalSize.w || !naturalSize.h) return 1;
    const rotated = rotation % 180 !== 0;
    const rotW = rotated ? naturalSize.h : naturalSize.w;
    const rotH = rotated ? naturalSize.w : naturalSize.h;
    return Math.max(aspect.frameW / rotW, aspect.frameH / rotH);
  }, [naturalSize, rotation, aspect]);

  const getBounds = useCallback(
    (nextZoom = zoom, nextRot = rotation, nextAspect = aspect) => {
      if (!naturalSize.w || !naturalSize.h) return { maxX: 0, maxY: 0 };
      const rotated = nextRot % 180 !== 0;
      const rotW = rotated ? naturalSize.h : naturalSize.w;
      const rotH = rotated ? naturalSize.w : naturalSize.h;
      const nextBase = Math.max(nextAspect.frameW / rotW, nextAspect.frameH / rotH);
      const dispW = rotW * nextBase * nextZoom;
      const dispH = rotH * nextBase * nextZoom;
      return {
        maxX: Math.max(0, (dispW - nextAspect.frameW) / 2),
        maxY: Math.max(0, (dispH - nextAspect.frameH) / 2),
      };
    },
    [naturalSize, zoom, rotation, aspect]
  );

  useEffect(() => {
    const { maxX, maxY } = getBounds();
    setOffset((prev) => ({
      x: clamp(prev.x, -maxX, maxX),
      y: clamp(prev.y, -maxY, maxY),
    }));
  }, [zoom, rotation, aspect, getBounds]);

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const { maxX, maxY } = getBounds();
    setOffset({
      x: clamp(dragRef.current.origX + dx, -maxX, maxX),
      y: clamp(dragRef.current.origY + dy, -maxY, maxY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    setZoom((z) => Number(clamp(z + delta, 1, 3.5).toFixed(2)));
  };

  const handleApplyCrop = async () => {
    const img = imgRef.current;
    if (!img || !naturalSize.w) return;
    setApplying(true);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = aspect.outW;
      canvas.height = aspect.outH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, aspect.outW, aspect.outH);

      const canvasScale = aspect.outW / aspect.frameW;
      ctx.save();
      ctx.translate(
        aspect.outW / 2 + offset.x * canvasScale,
        aspect.outH / 2 + offset.y * canvasScale
      );
      ctx.rotate((rotation * Math.PI) / 180);
      const totalScale = baseScale * zoom * canvasScale;
      ctx.scale(totalScale, totalScale);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();

      const blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
      );

      if (!blob) {
        onKeepOriginal();
        return;
      }

      const cleanBase = file.name.replace(/\.[^.]+$/, '') || 'product';
      const croppedFile = new File([blob], `${cleanBase}-cropped.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });
      onApply(croppedFile);
    } finally {
      setApplying(false);
    }
  };

  if (!file || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-emerald-500/25 bg-white shadow-2xl dark:bg-[#0c1912]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-emerald-500/15">
          <div>
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Crop className="h-4 w-4 text-emerald-500" />
              Crop &amp; Adjust Image
              {queueTotal > 1 && (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {queueIndex + 1} / {queueTotal}
                </span>
              )}
            </h3>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              Drag image to reposition, scroll or use slider to zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close cropper"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Aspect Ratio Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 border-b border-slate-100 px-5 py-2.5 dark:border-emerald-500/10">
          {ASPECT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setAspectId(opt.id)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                aspectId === opt.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Interactive Crop Stage */}
        <div className="flex items-center justify-center bg-slate-950/95 p-5 select-none">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            style={{ width: aspect.frameW, height: aspect.frameH }}
            className="relative cursor-grab overflow-hidden rounded-2xl border-2 border-emerald-400 shadow-[0_0_0_9999px_rgba(2,6,23,0.45)] active:cursor-grabbing touch-none"
          >
            {imgSrc && (
              <img
                ref={imgRef}
                src={imgSrc}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) =>
                  setNaturalSize({
                    w: e.currentTarget.naturalWidth,
                    h: e.currentTarget.naturalHeight,
                  })
                }
                style={{
                  position: 'absolute',
                  left: aspect.frameW / 2 - naturalSize.w / 2,
                  top: aspect.frameH / 2 - naturalSize.h / 2,
                  width: naturalSize.w || 'auto',
                  height: naturalSize.h || 'auto',
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transformOrigin: 'center center',
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${
                    baseScale * zoom
                  }) rotate(${rotation}deg)`,
                }}
              />
            )}

            {/* Rule-of-thirds overlay grid */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/20" />
              ))}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4 px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2">
              <ZoomOut className="h-4 w-4 text-slate-400" />
              <input
                type="range"
                min="1"
                max="3.5"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-emerald-500"
              />
              <ZoomIn className="h-4 w-4 text-slate-400" />
              <span className="w-11 text-right text-xs font-bold text-slate-600 dark:text-slate-300">
                {zoom.toFixed(1)}x
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                title="Rotate Left"
                className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                title="Rotate Right"
                className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <RotateCw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-emerald-500/15">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onKeepOriginal}
                className="rounded-full border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5"
              >
                Use Original
              </button>
              {queueTotal > 1 && onSkipAll && (
                <button
                  type="button"
                  onClick={onSkipAll}
                  className="rounded-full px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                >
                  Keep All Originals
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={applying}
              onClick={handleApplyCrop}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              {applying ? 'Cropping...' : 'Apply Crop'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const MultiImageCropUploader = ({
  files = [],
  onChange,
  maxImages = 4,
  label = 'Product Images',
  existingCount = 0,
}) => {
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState([]);
  const [cropQueue, setCropQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [editingIndex, setEditingIndex] = useState(null);

  const remainingSlots = Math.max(0, maxImages - existingCount - files.length);

  // Maintain object URLs cleanly when files array changes
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [files]);

  const handleFilePick = (e) => {
    const picked = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith('image/')
    );
    e.target.value = '';
    if (!picked.length || remainingSlots <= 0) return;

    const accepted = picked.slice(0, remainingSlots);
    setCropQueue(accepted);
    setQueueIndex(0);
    setEditingIndex(null);
  };

  const activeCropFile =
    editingIndex !== null
      ? files[editingIndex]
      : cropQueue.length > 0
      ? cropQueue[queueIndex]
      : null;

  const advanceQueue = (nextFile, keepRemainingOriginals = false) => {
    if (editingIndex !== null) {
      if (nextFile) {
        const updated = [...files];
        updated[editingIndex] = nextFile;
        onChange(updated);
      }
      setEditingIndex(null);
      return;
    }

    if (keepRemainingOriginals) {
      const rest = cropQueue.slice(queueIndex);
      onChange([...files, ...rest].slice(0, maxImages - existingCount));
      setCropQueue([]);
      setQueueIndex(0);
      return;
    }

    const updatedFiles = nextFile
      ? [...files, nextFile].slice(0, maxImages - existingCount)
      : files;
    onChange(updatedFiles);

    if (queueIndex + 1 < cropQueue.length) {
      setQueueIndex((i) => i + 1);
    } else {
      setCropQueue([]);
      setQueueIndex(0);
    }
  };

  const handleRemove = (idx) => {
    onChange(files.filter((_, i) => i !== idx));
  };

  const allowedTotal = Math.max(0, maxImages - existingCount);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label} ({existingCount + files.length}/{maxImages})
        </label>
        {remainingSlots > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-300"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Add {files.length > 0 ? 'More ' : ''}Photo{remainingSlots > 1 ? 's' : ''}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilePick}
        className="hidden"
      />

      {/* Visual Slot Grid (up to allowedTotal slots) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: allowedTotal }).map((_, slotIdx) => {
          const previewUrl = previews[slotIdx];
          if (previewUrl) {
            return (
              <div
                key={`filled-${slotIdx}`}
                className="group relative aspect-square overflow-hidden rounded-2xl border border-emerald-500/30 bg-slate-100 dark:bg-[#07120c]"
              >
                <img
                  src={previewUrl}
                  alt={`Preview ${slotIdx + 1}`}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                  #{existingCount + slotIdx + 1}
                </span>

                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-2">
                  <button
                    type="button"
                    onClick={() => setEditingIndex(slotIdx)}
                    className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-slate-900 shadow transition hover:bg-emerald-400"
                    title="Crop image"
                  >
                    <Crop className="h-3 w-3" /> Crop
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(slotIdx)}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow transition hover:bg-rose-500"
                    title="Remove image"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          }

          return (
            <button
              key={`empty-${slotIdx}`}
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-3 text-center transition hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-emerald-800/60 dark:bg-[#09120d] dark:hover:border-emerald-500 dark:hover:bg-emerald-950/30"
            >
              <ImagePlus className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Add Image #{existingCount + slotIdx + 1}
              </span>
              <span className="text-[10px] text-slate-400">Preview &amp; Crop</span>
            </button>
          );
        })}
      </div>

      {allowedTotal === 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Maximum of {maxImages} images reached. Delete an existing image to upload a new one.
        </p>
      )}

      {activeCropFile && (
        <ImageCropModal
          file={activeCropFile}
          queueIndex={editingIndex !== null ? 0 : queueIndex}
          queueTotal={editingIndex !== null ? 1 : cropQueue.length}
          onApply={(cropped) => advanceQueue(cropped)}
          onKeepOriginal={() =>
            editingIndex !== null ? setEditingIndex(null) : advanceQueue(activeCropFile)
          }
          onSkipAll={() => advanceQueue(null, true)}
          onCancel={() => {
            setEditingIndex(null);
            setCropQueue([]);
            setQueueIndex(0);
          }}
        />
      )}
    </div>
  );
};
