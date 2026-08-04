import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, CaretLeft, CaretRight, Star } from "@phosphor-icons/react";

const reviewsSourceUrl =
  "https://yandex.ru/maps/org/okhotkhozyaystvo_velikovskoye/240564135810/reviews/";

const reviews = [
  {
    author: "Анонимный отзыв",
    initials: "А",
    rating: 5,
    date: "29 августа 2019",
    text: "Прекрасное место, отличная организация охоты и отдыха, профессиональный и заботливый персонал.",
  },
  {
    author: "Евгений Недошивин",
    initials: "ЕН",
    rating: 5,
    date: "30 октября 2023",
    text: "Бываем каждый год! Всё нравится!",
  },
  {
    author: "АЛЕК СЕЙП",
    initials: "АС",
    rating: 5,
    date: "8 октября 2023",
    text: "Очень уютное место, Волга рядом.",
  },
  {
    author: "Алексей М.",
    initials: "АМ",
    rating: 5,
    date: "14 марта 2019",
    text: "Хорошее сопровождение. Хорошая охота.",
  },
  {
    author: "Екатерина Огородникова",
    initials: "ЕО",
    rating: 5,
    date: "26 января 2019",
    text: "Природа супер! Персонал супер! Охота и рыбалка на высоте! Очень рекомендую! Даже просто с семьёй можно приехать отдыхать!",
  },
  {
    author: "Инкогнито 4579",
    initials: "И4",
    rating: 5,
    date: "29 декабря 2023",
    text: "Лучшее охотхозяйство, радушный персонал,адекватные цены",
  },
  {
    author: "Александр",
    initials: "А",
    rating: 5,
    date: "1 апреля 2025",
    text: "Супер классное место. Для души и тела. Побольше бы таких мест для отдыха.",
  },
  {
    author: "Алексей Володин",
    initials: "АВ",
    rating: 5,
    date: "22 августа 2018",
    text: "Много мест для охоты. Приветливый персонал. Всё отлично.",
  },
];

const loopedReviews = Array.from({ length: 3 }, (_, loopIndex) =>
  reviews.map((review, reviewIndex) => ({
    ...review,
    absoluteIndex: loopIndex * reviews.length + reviewIndex,
    isClone: loopIndex !== 1,
    loopIndex,
    reviewIndex,
  })),
).flat();

function Rating({ value }) {
  return (
    <div className="review-card__rating" aria-label={`Оценка ${value} из 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          className={index < value ? "is-filled" : ""}
          key={index}
          size={15}
          weight={index < value ? "fill" : "regular"}
        />
      ))}
    </div>
  );
}

export function ReviewsSection() {
  const listRef = useRef(null);
  const activeIndexRef = useRef(0);
  const scrollFrameRef = useRef(null);
  const scrollStopTimerRef = useRef(null);
  const [activeAbsoluteIndex, setActiveAbsoluteIndex] = useState(reviews.length);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoplayCycle, setAutoplayCycle] = useState(0);
  const [hasFocus, setHasFocus] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPointerActive, setIsPointerActive] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const restartAutoplay = useCallback(() => {
    setAutoplayCycle((cycle) => cycle + 1);
  }, []);

  const getCards = useCallback(() => {
    const list = listRef.current;
    if (!list) return [];
    return Array.from(list.querySelectorAll(".review-card"));
  }, []);

  const getClosestAbsoluteIndex = useCallback(() => {
    const list = listRef.current;
    const cards = getCards();
    if (!list || cards.length === 0) return reviews.length;

    const viewportCenter = list.scrollLeft + list.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - viewportCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  }, [getCards]);

  const scrollToAbsolute = useCallback((absoluteIndex, behavior = "smooth") => {
    const list = listRef.current;
    const cards = getCards();
    const card = cards[absoluteIndex];
    if (!list || !card) return;

    const left = card.offsetLeft - (list.clientWidth - card.offsetWidth) / 2;
    const effectiveBehavior = behavior === "smooth" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : behavior;
    list.scrollTo({ left, behavior: effectiveBehavior });
  }, [getCards]);

  const updateActiveReview = useCallback((absoluteIndex) => {
    const logicalIndex = ((absoluteIndex % reviews.length) + reviews.length) % reviews.length;
    activeIndexRef.current = logicalIndex;
    setActiveAbsoluteIndex(absoluteIndex);
    setActiveIndex(logicalIndex);
  }, []);

  const normalizeLoopPosition = useCallback(() => {
    const absoluteIndex = getClosestAbsoluteIndex();
    const logicalIndex = ((absoluteIndex % reviews.length) + reviews.length) % reviews.length;

    if (absoluteIndex < reviews.length || absoluteIndex >= reviews.length * 2) {
      const normalizedIndex = reviews.length + logicalIndex;
      scrollToAbsolute(normalizedIndex, "auto");
      updateActiveReview(normalizedIndex);
      return;
    }

    updateActiveReview(absoluteIndex);
  }, [getClosestAbsoluteIndex, scrollToAbsolute, updateActiveReview]);

  const moveBy = useCallback((delta) => {
    const currentIndex = getClosestAbsoluteIndex();
    const targetIndex = currentIndex + delta;
    if (targetIndex < 0) {
      scrollToAbsolute(reviews.length * 2 - 1, "auto");
      return;
    }
    if (targetIndex >= loopedReviews.length) {
      scrollToAbsolute(reviews.length, "auto");
      return;
    }
    scrollToAbsolute(targetIndex);
  }, [getClosestAbsoluteIndex, scrollToAbsolute]);

  const goToReview = useCallback((reviewIndex) => {
    const targetIndex = reviews.length + reviewIndex;
    scrollToAbsolute(targetIndex, "auto");
    updateActiveReview(targetIndex);
  }, [scrollToAbsolute, updateActiveReview]);

  const handleScroll = useCallback(() => {
    if (scrollFrameRef.current) window.cancelAnimationFrame(scrollFrameRef.current);
    scrollFrameRef.current = window.requestAnimationFrame(() => {
      updateActiveReview(getClosestAbsoluteIndex());
    });

    if (scrollStopTimerRef.current) window.clearTimeout(scrollStopTimerRef.current);
    scrollStopTimerRef.current = window.setTimeout(normalizeLoopPosition, 180);
  }, [getClosestAbsoluteIndex, normalizeLoopPosition, updateActiveReview]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReduceMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const alignCurrentReview = () => {
      scrollToAbsolute(reviews.length + activeIndexRef.current, "auto");
    };
    const frameId = window.requestAnimationFrame(alignCurrentReview);
    window.addEventListener("resize", alignCurrentReview);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", alignCurrentReview);
    };
  }, [scrollToAbsolute]);

  useEffect(() => () => {
    if (scrollFrameRef.current) window.cancelAnimationFrame(scrollFrameRef.current);
    if (scrollStopTimerRef.current) window.clearTimeout(scrollStopTimerRef.current);
  }, []);

  useEffect(() => {
    if (hasFocus || isHovered || isPointerActive || reduceMotion) return undefined;

    const intervalId = window.setInterval(() => {
      if (!document.hidden) moveBy(1);
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [autoplayCycle, hasFocus, isHovered, isPointerActive, moveBy, reduceMotion]);

  const visiblePosition = (absoluteIndex) => Math.max(-2, Math.min(2, absoluteIndex - activeAbsoluteIndex));

  return (
    <section className="reviews-section page-shell" id="reviews" aria-labelledby="reviews-title">
      <div className="reviews-section__head">
        <div>
          <p className="section-label">Отзывы гостей</p>
          <h2 id="reviews-title">О впечатлениях после поездки</h2>
        </div>
        <div className="reviews-section__source">
          <p>8 цитат из 21 отзыва на Яндекс Картах</p>
          <a href={reviewsSourceUrl} target="_blank" rel="noreferrer">
            Все отзывы в Яндекс Картах <ArrowUpRight size={17} weight="regular" />
          </a>
        </div>
      </div>

      <div
        className="reviews-carousel"
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
        }}
        onFocusCapture={() => setHasFocus(true)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onPointerCancel={() => setIsPointerActive(false)}
        onPointerDown={() => {
          setIsPointerActive(true);
          restartAutoplay();
        }}
        onPointerUp={() => {
          setIsPointerActive(false);
          restartAutoplay();
        }}
        onWheel={restartAutoplay}
      >
        <div
          className="reviews-list"
          aria-label="Отзывы гостей"
          onScroll={handleScroll}
          ref={listRef}
        >
          {loopedReviews.map((review) => {
            const isActive = review.absoluteIndex === activeAbsoluteIndex;
            return (
              <article
                aria-hidden={review.isClone}
                aria-label={review.isClone ? undefined : `Отзыв ${review.reviewIndex + 1} из ${reviews.length}`}
                className={`review-card ${isActive ? "is-active" : ""}`}
                key={`${review.author}-${review.date}-${review.loopIndex}`}
                style={{ "--review-offset": visiblePosition(review.absoluteIndex) }}
              >
                <p className="review-card__text">«{review.text}»</p>

                <div className="review-card__meta">
                  <div className="review-card__person">
                    <div>
                      <p className="review-card__author">{review.author}</p>
                      <p className="review-card__date">{review.date}</p>
                      <a
                        className="review-card__source"
                        href={reviewsSourceUrl}
                        rel="noreferrer"
                        tabIndex={review.isClone ? -1 : undefined}
                        target="_blank"
                      >
                        Яндекс Карты <ArrowUpRight size={13} weight="regular" />
                      </a>
                    </div>
                  </div>
                  <Rating value={review.rating} />
                </div>
              </article>
            );
          })}
        </div>

        <div className="reviews-controls" aria-label="Управление отзывами">
          <button
            type="button"
            className="reviews-controls__arrow"
            aria-label="Предыдущий отзыв"
            onClick={() => {
              moveBy(-1);
              restartAutoplay();
            }}
          >
            <CaretLeft size={20} weight="regular" />
          </button>

          <div className="reviews-pagination" aria-label="Выбор отзыва">
            {reviews.map((review, index) => (
              <button
                type="button"
                aria-label={`Показать отзыв ${index + 1} из ${reviews.length}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className={index === activeIndex ? "is-active" : ""}
                key={`${review.author}-${review.date}`}
                onClick={() => {
                  goToReview(index);
                  restartAutoplay();
                }}
              >
                <span />
              </button>
            ))}
          </div>

          <button
            type="button"
            className="reviews-controls__arrow"
            aria-label="Следующий отзыв"
            onClick={() => {
              moveBy(1);
              restartAutoplay();
            }}
          >
            <CaretRight size={20} weight="regular" />
          </button>
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          Отзыв {activeIndex + 1} из {reviews.length}
        </p>
      </div>
    </section>
  );
}
