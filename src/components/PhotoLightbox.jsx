import { useCallback, useEffect, useRef } from "react";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { useFocusTrap } from "../hooks/useFocusTrap.js";
import { Photo } from "./Photo.jsx";

export function PhotoLightbox({
  index,
  onClose,
  onIndexChange,
  open,
  photos,
  returnFocusRef,
  title,
}) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const pointerStartRef = useRef(null);
  const total = photos.length;

  const goTo = useCallback((nextIndex) => {
    if (!total) return;
    onIndexChange((nextIndex + total) % total);
  }, [onIndexChange, total]);

  const moveBy = useCallback((delta) => {
    if (!total) return;
    onIndexChange((current) => (current + delta + total) % total);
  }, [onIndexChange, total]);

  useFocusTrap(open, dialogRef, onClose, closeRef, returnFocusRef);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveBy(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveBy(1);
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(total - 1);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goTo, moveBy, open, total]);

  if (!open || !total) return null;
  const currentPhoto = photos[index] ?? photos[0];

  return (
    <div className="photo-lightbox-layer" role="presentation">
      <button
        className="photo-lightbox__backdrop"
        type="button"
        tabIndex={-1}
        aria-label="Закрыть просмотр фотографии"
        onClick={onClose}
      />
      <section
        className="photo-lightbox"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-lightbox-title"
      >
        <header className="photo-lightbox__header">
          <p id="photo-lightbox-title">{title}</p>
          <span aria-live="polite">{index + 1} / {total}</span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Закрыть просмотр фотографии">
            <X size={20} weight="regular" aria-hidden="true" />
          </button>
        </header>
        <div
          className="photo-lightbox__stage"
          onPointerDown={(event) => {
            pointerStartRef.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerCancel={() => {
            pointerStartRef.current = null;
          }}
          onPointerUp={(event) => {
            const start = pointerStartRef.current;
            pointerStartRef.current = null;
            if (!start) return;
            const deltaX = event.clientX - start.x;
            const deltaY = event.clientY - start.y;
            if (Math.abs(deltaX) < 54 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
            moveBy(deltaX > 0 ? -1 : 1);
          }}
        >
          <button type="button" className="photo-lightbox__arrow photo-lightbox__arrow--previous" onClick={() => moveBy(-1)} aria-label="Предыдущая фотография">
            <CaretLeft size={24} weight="regular" aria-hidden="true" />
          </button>
          <Photo
            base={currentPhoto.base}
            avifSrcSet={currentPhoto.avifSrcSet}
            webpSrcSet={currentPhoto.webpSrcSet}
            sizes="100vw"
            pictureClassName="photo-lightbox__picture"
            alt={currentPhoto.alt}
            fetchPriority="high"
            style={{ objectPosition: currentPhoto.objectPosition }}
          />
          <button type="button" className="photo-lightbox__arrow photo-lightbox__arrow--next" onClick={() => moveBy(1)} aria-label="Следующая фотография">
            <CaretRight size={24} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
