import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Photo } from "./Photo.jsx";

export function PhotoCarousel({
  autoplayMs = 0,
  className = "",
  compact = false,
  horizontal = false,
  label,
  onOpen,
  photos,
  priorityFirst = false,
  showCaption = false,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasFocus, setHasFocus] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPointerActive, setIsPointerActive] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const pointerStartRef = useRef(null);
  const didSwipeRef = useRef(false);
  const labelId = useId();
  const total = photos.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [photos]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReduceMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener?.("change", updatePreference);
    return () => mediaQuery.removeEventListener?.("change", updatePreference);
  }, []);

  const goTo = useCallback((index) => {
    setActiveIndex((index + total) % total);
  }, [total]);

  const moveBy = useCallback((delta) => {
    setActiveIndex((current) => (current + delta + total) % total);
  }, [total]);

  const navigateTo = useCallback((index) => {
    goTo(index);
  }, [goTo]);

  const navigateBy = useCallback((delta) => {
    moveBy(delta);
  }, [moveBy]);

  useEffect(() => {
    if (
      autoplayMs <= 0
      || total <= 1
      || hasFocus
      || isHovered
      || isPointerActive
      || reduceMotion
    ) return undefined;

    const timer = window.setTimeout(() => moveBy(1), autoplayMs);
    return () => window.clearTimeout(timer);
  }, [activeIndex, autoplayMs, hasFocus, isHovered, isPointerActive, moveBy, reduceMotion, total]);

  if (total === 0) return null;
  const activePhoto = photos[activeIndex] ?? photos[0];
  const photo = (
    <Photo
      base={activePhoto.base}
      avifSrcSet={activePhoto.avifSrcSet}
      webpSrcSet={activePhoto.webpSrcSet}
      sizes={compact ? "(max-width: 700px) 92vw, 360px" : "(max-width: 700px) 92vw, 760px"}
      pictureClassName="photo-carousel__picture"
      alt={activePhoto.alt}
      loading={activeIndex === 0 ? "eager" : "lazy"}
      fetchPriority={priorityFirst && activeIndex === 0 ? "high" : "auto"}
      style={{ objectPosition: activePhoto.objectPosition }}
    />
  );

  return (
    <section
      className={`photo-carousel${compact ? " photo-carousel--compact" : ""}${horizontal ? " photo-carousel--horizontal" : ""}${showCaption ? " photo-carousel--with-caption" : ""}${className ? ` ${className}` : ""}`}
      role="region"
      aria-roledescription="карусель"
      aria-labelledby={labelId}
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          navigateBy(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          navigateBy(1);
        } else if (event.key === "Home") {
          event.preventDefault();
          navigateTo(0);
        } else if (event.key === "End") {
          event.preventDefault();
          navigateTo(total - 1);
        }
      }}
    >
      <span className="sr-only" id={labelId}>{label}</span>
      <div
        className="photo-carousel__stage"
        onPointerDown={(event) => {
          pointerStartRef.current = { x: event.clientX, y: event.clientY };
          didSwipeRef.current = false;
          setIsPointerActive(true);
        }}
        onPointerCancel={() => {
          pointerStartRef.current = null;
          setIsPointerActive(false);
        }}
        onPointerUp={(event) => {
          const start = pointerStartRef.current;
          pointerStartRef.current = null;
          setIsPointerActive(false);
          if (!start) return;
          const deltaX = event.clientX - start.x;
          const deltaY = event.clientY - start.y;
          if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
          didSwipeRef.current = true;
          navigateBy(deltaX > 0 ? -1 : 1);
        }}
      >
        {horizontal ? (
          <div
            className="photo-carousel__track"
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          >
            {photos.map((item, index) => (
              <div
                className="photo-carousel__slide"
                aria-hidden={index === activeIndex ? undefined : "true"}
                key={`${item.id}-slide`}
              >
                <Photo
                  base={item.base}
                  avifSrcSet={item.avifSrcSet}
                  webpSrcSet={item.webpSrcSet}
                  sizes="(max-width: 700px) calc(100vw - 32px), min(1180px, calc(100vw - 64px))"
                  pictureClassName="photo-carousel__picture"
                  alt={item.alt}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={priorityFirst && index === 0 ? "high" : "auto"}
                  style={{ objectPosition: item.objectPosition }}
                />
              </div>
            ))}
          </div>
        ) : onOpen ? (
          <button
            className="photo-carousel__open"
            type="button"
            aria-label={`Открыть фотографию: ${activePhoto.alt}`}
            onClick={(event) => {
              if (didSwipeRef.current) {
                didSwipeRef.current = false;
                return;
              }
              onOpen(activeIndex, event.currentTarget);
            }}
          >
            {photo}
          </button>
        ) : photo}

        {total > 1 ? (
          <>
            <button
              className="photo-carousel__arrow photo-carousel__arrow--previous"
              type="button"
              aria-label={`Предыдущая фотография: ${label}`}
              onClick={() => navigateBy(-1)}
            >
              <CaretLeft size={compact ? 18 : 21} weight="regular" aria-hidden="true" />
            </button>
            <button
              className="photo-carousel__arrow photo-carousel__arrow--next"
              type="button"
              aria-label={`Следующая фотография: ${label}`}
              onClick={() => navigateBy(1)}
            >
              <CaretRight size={compact ? 18 : 21} weight="regular" aria-hidden="true" />
            </button>
          </>
        ) : null}

        <span className="photo-carousel__counter" aria-live="polite">
          {activeIndex + 1} / {total}
        </span>

      </div>

      {showCaption ? (
        <p className="photo-carousel__caption" aria-live="polite">{activePhoto.caption}</p>
      ) : null}

      {total > 1 ? (
        <div className="photo-carousel__dots" role="group" aria-label={`Выбор фотографии: ${label}`}>
          {photos.map((item, index) => (
            <button
              type="button"
              className={index === activeIndex ? "is-active" : ""}
              aria-label={`Показать фотографию ${index + 1} из ${total}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => navigateTo(index)}
              key={`${item.id}-${index}`}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
