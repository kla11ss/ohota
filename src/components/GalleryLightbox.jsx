import { useCallback, useEffect, useRef } from "react";
import { ArrowLeft, CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { galleryImages } from "../gallery.js";
import { useFocusTrap } from "../hooks/useFocusTrap.js";
import { Photo } from "./Photo.jsx";

export function GalleryLightbox({
  index,
  onClose,
  onIndexChange,
  onOpenPhoto,
  onShowGrid,
  open,
  returnFocusRef,
  view,
}) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const gridBackRef = useRef(null);
  const pointerStartRef = useRef(null);
  const lastGridIndexRef = useRef(null);

  const goToIndex = useCallback((nextIndex) => {
    const normalizedIndex = (nextIndex + galleryImages.length) % galleryImages.length;
    onIndexChange(normalizedIndex);
  }, [onIndexChange]);

  const moveBy = useCallback((delta) => {
    onIndexChange((currentIndex) => {
      const safeIndex = Number.isInteger(currentIndex) ? currentIndex : 0;
      return (safeIndex + delta + galleryImages.length) % galleryImages.length;
    });
  }, [onIndexChange]);

  useFocusTrap(open, dialogRef, onClose, closeRef, returnFocusRef);

  useEffect(() => {
    if (!open || view !== "photo") return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveBy(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveBy(1);
      } else if (event.key === "Home") {
        event.preventDefault();
        goToIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goToIndex(galleryImages.length - 1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goToIndex, moveBy, open, view]);

  useEffect(() => {
    if (!open) return undefined;

    const frameId = window.requestAnimationFrame(() => {
      if (view === "photo") {
        gridBackRef.current?.focus({ preventScroll: true });
        return;
      }

      const gridIndex = lastGridIndexRef.current;
      if (Number.isInteger(gridIndex)) {
        dialogRef.current
          ?.querySelector(`[data-gallery-grid-item="${gridIndex}"]`)
          ?.focus({ preventScroll: true });
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [open, view]);

  if (!open) return null;

  const currentImage = galleryImages[index] ?? galleryImages[0];
  const isGrid = view === "grid";

  return (
    <div className="gallery-lightbox-layer" role="presentation">
      <button
        className="gallery-lightbox__backdrop"
        type="button"
        tabIndex={-1}
        aria-label="Закрыть галерею"
        onClick={onClose}
      />
      <section
        className={`gallery-lightbox ${isGrid ? "is-grid" : "is-photo"}`}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-lightbox-title"
      >
        <header className="gallery-lightbox__header">
          <p id="gallery-lightbox-title">Галерея природы</p>
          {isGrid ? (
            <p className="gallery-lightbox__counter">
              {galleryImages.length} фотографий
            </p>
          ) : (
            <button
              className="gallery-lightbox__grid-back"
              ref={gridBackRef}
              type="button"
              onClick={onShowGrid}
            >
              <ArrowLeft size={17} weight="regular" />
              Все фотографии
            </button>
          )}
          <button
            className="gallery-lightbox__close"
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Закрыть галерею"
          >
            <X size={20} weight="regular" />
          </button>
        </header>

        {isGrid ? (
          <div className="gallery-lightbox__grid-scroll">
            <ol className="gallery-lightbox__grid" aria-label="Все фотографии природы">
              {galleryImages.map((image) => (
                <li key={image.id}>
                  <button
                    type="button"
                    data-gallery-grid-item={image.index}
                    aria-label={`Открыть фотографию: ${image.caption}`}
                    onClick={() => {
                      lastGridIndexRef.current = image.index;
                      onOpenPhoto(image.index);
                    }}
                  >
                    <img src={image.thumbnail} alt="" loading="eager" decoding="async" />
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <>
            <div
              className="gallery-lightbox__stage"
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
              <button
                className="gallery-lightbox__arrow gallery-lightbox__arrow--previous"
                type="button"
                onClick={() => moveBy(-1)}
                aria-label="Предыдущая фотография"
              >
                <CaretLeft size={24} weight="regular" />
              </button>
              <Photo
                base={currentImage.base}
                pictureClassName="gallery-lightbox__picture"
                alt={currentImage.alt}
                fetchPriority="high"
              />
              <button
                className="gallery-lightbox__arrow gallery-lightbox__arrow--next"
                type="button"
                onClick={() => moveBy(1)}
                aria-label="Следующая фотография"
              >
                <CaretRight size={24} weight="regular" />
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
