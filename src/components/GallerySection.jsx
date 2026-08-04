import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { galleryImages, galleryPreviewImages } from "../gallery.js";
import { Photo } from "./Photo.jsx";

export function GallerySection({ onOpen, onOpenAll }) {
  const listRef = useRef(null);
  const scrollFrameRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const getCards = useCallback(() => {
    if (!listRef.current) return [];
    return Array.from(listRef.current.querySelectorAll("[data-gallery-card]"));
  }, []);

  const getClosestIndex = useCallback(() => {
    const list = listRef.current;
    const cards = getCards();
    if (!list || cards.length === 0) return 0;

    const viewportCenter = list.scrollLeft + list.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, index) => {
      const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - viewportCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  }, [getCards]);

  const scrollToIndex = useCallback((index, behavior = "smooth") => {
    const list = listRef.current;
    const card = getCards()[index];
    if (!list || !card) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = card.offsetLeft - (list.clientWidth - card.offsetWidth) / 2;
    list.scrollTo({ left, behavior: reduceMotion ? "auto" : behavior });
    setActiveIndex(index);
  }, [getCards]);

  const moveBy = useCallback((delta) => {
    const currentIndex = getClosestIndex();
    const nextIndex = (currentIndex + delta + galleryPreviewImages.length) % galleryPreviewImages.length;
    scrollToIndex(nextIndex);
  }, [getClosestIndex, scrollToIndex]);

  const handleScroll = useCallback(() => {
    if (scrollFrameRef.current) window.cancelAnimationFrame(scrollFrameRef.current);
    scrollFrameRef.current = window.requestAnimationFrame(() => {
      setActiveIndex(getClosestIndex());
    });
  }, [getClosestIndex]);

  useEffect(() => () => {
    if (scrollFrameRef.current) window.cancelAnimationFrame(scrollFrameRef.current);
  }, []);

  return (
    <section className="gallery-section" id="gallery" aria-labelledby="gallery-title">
      <div className="gallery-section__head page-shell">
        <div>
          <p className="section-label section-label--light">Галерея</p>
          <h2 id="gallery-title">Природа Великовского</h2>
        </div>
        <p>Лес, вода, открытые угодья и животные — живые кадры без постановки.</p>
      </div>

      <div
        className="gallery-carousel"
        role="region"
        aria-roledescription="карусель"
        aria-label="Избранные фотографии хозяйства"
      >
        <ol
          className="gallery-list"
          ref={listRef}
          onScroll={handleScroll}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const delta = event.key === "ArrowRight" ? 1 : -1;
            const nextIndex = (getClosestIndex() + delta + galleryPreviewImages.length)
              % galleryPreviewImages.length;
            scrollToIndex(nextIndex);
            window.requestAnimationFrame(() => {
              getCards()[nextIndex]?.querySelector("button")?.focus();
            });
          }}
        >
          {galleryPreviewImages.map((image, index) => (
            <li
              className={`gallery-card ${index === activeIndex ? "is-active" : ""}`}
              data-gallery-card
              aria-roledescription="слайд"
              aria-label={`${index + 1} из ${galleryPreviewImages.length}`}
              key={image.id}
            >
              <button
                type="button"
                id={`gallery-preview-${image.id}`}
                aria-haspopup="dialog"
                aria-current={index === activeIndex ? "true" : undefined}
                aria-label={`Открыть фотографию: ${image.caption}`}
                onClick={(event) => onOpen?.(image.index, event.currentTarget)}
              >
                <Photo
                  base={image.base}
                  pictureClassName="gallery-card__picture"
                  alt=""
                  loading="lazy"
                />
                <span className="gallery-card__shade" aria-hidden="true" />
                <span className="gallery-card__caption">
                  <small>{String(index + 1).padStart(2, "0")}</small>
                  <strong>{image.caption}</strong>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <div className="gallery-controls page-shell">
          <p className="gallery-controls__counter" aria-live="polite">
            <span>{String(activeIndex + 1).padStart(2, "0")}</span>
            <span aria-hidden="true">/</span>
            <span>{String(galleryPreviewImages.length).padStart(2, "0")}</span>
          </p>
          <div className="gallery-controls__arrows">
            <button type="button" onClick={() => moveBy(-1)} aria-label="Предыдущая фотография">
              <CaretLeft size={20} weight="regular" />
            </button>
            <button type="button" onClick={() => moveBy(1)} aria-label="Следующая фотография">
              <CaretRight size={20} weight="regular" />
            </button>
          </div>
        </div>
      </div>

      <div className="gallery-section__open page-shell">
        <button
          className="text-link text-link--light"
          type="button"
          id="gallery-open-all"
          onClick={(event) => onOpenAll?.(event.currentTarget)}
        >
          Открыть всю галерею
          <span>{galleryImages.length} фотографий</span>
          <ArrowRight size={17} weight="regular" />
        </button>
      </div>
    </section>
  );
}
