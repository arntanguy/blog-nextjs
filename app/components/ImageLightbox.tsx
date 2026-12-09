"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LoadingImage } from "@/app/components/LoadingImage";

export type LightboxItem = {
  src: string;
  alt: string;
  title?: string;
  description?: string;
};

type Props = {
  items: LightboxItem[];
  index: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
};

export default function ImageLightbox({
  items,
  index,
  onClose,
  onPrevious,
  onNext,
}: Props) {
  const item = items[index];
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
  }, [item?.src]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onPrevious();
      if (event.key === "ArrowRight") onNext();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, onNext, onPrevious]);

  if (!item) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xl sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={item.title || item.alt || "Image viewer"}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-full min-h-32 min-w-32 max-w-7xl flex-col items-center gap-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute -right-2 -top-2 z-10 rounded-full bg-white/90 px-3 py-1 text-2xl leading-none text-gray-900 shadow-lg transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-white"
          aria-label="Close image viewer"
        >
          &times;
        </button>

        <LoadingImage
          key={item.src}
          src={item.src}
          alt={item.alt}
          className="max-h-[calc(100vh-12rem)] max-w-[calc(100vw-2rem)] object-contain shadow-2xl sm:max-w-[calc(100vw-8rem)]"
          wrapperClassName="max-h-[calc(100vh-12rem)] max-w-[calc(100vw-2rem)] sm:max-w-[calc(100vw-8rem)]"
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}
        />

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center" aria-live="polite">
            <span className="rounded-full bg-black/60 px-4 py-2 text-sm text-white">Loading image…</span>
          </div>
        )}

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={onPrevious}
              className="fixed left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 px-4 py-2 text-3xl text-white transition hover:bg-black/80 focus:outline-none focus:ring-2 focus:ring-white sm:left-6"
              aria-label="Previous image"
            >
              &#8249;
            </button>
            <button
              type="button"
              onClick={onNext}
              className="fixed right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 px-4 py-2 text-3xl text-white transition hover:bg-black/80 focus:outline-none focus:ring-2 focus:ring-white sm:right-6"
              aria-label="Next image"
            >
              &#8250;
            </button>
          </>
        )}

        {(item.title || item.description || items.length > 1) && (
          <div className="w-full max-w-3xl rounded-xl bg-black/60 px-5 py-3 text-center text-white shadow-xl backdrop-blur-md">
            {item.title && <h2 className="text-base font-semibold sm:text-lg">{item.title}</h2>}
            {item.description && <p className="mt-1 text-sm text-white/80">{item.description}</p>}
            {items.length > 1 && (
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-white/60">
                {index + 1} / {items.length}
              </p>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
