import { useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft } from "@phosphor-icons/react";
import { PlanCta } from "./PlanCta.jsx";
import { Photo } from "./Photo.jsx";

export function PageHero({
  image,
  mobileImage,
  imageAlt,
  label,
  title,
  text,
  targetId,
  menuOpen,
  onPlan,
  planAnchorRef,
  showPlanCta,
}) {
  const homeLinkSlotRef = useRef(null);
  const [homeLinkFloating, setHomeLinkFloating] = useState(false);

  useLayoutEffect(() => {
    const slot = homeLinkSlotRef.current;
    if (!slot) return undefined;

    let observer;
    const updateFromPosition = () => {
      setHomeLinkFloating(slot.getBoundingClientRect().bottom <= 20);
    };

    updateFromPosition();
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => setHomeLinkFloating(entry.boundingClientRect.bottom <= 20),
        { root: null, rootMargin: "-20px 0px 0px 0px", threshold: [0, 1] },
      );
      observer.observe(slot);
    } else {
      window.addEventListener("scroll", updateFromPosition, { passive: true });
    }
    window.addEventListener("resize", updateFromPosition, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updateFromPosition);
      window.removeEventListener("resize", updateFromPosition);
    };
  }, []);

  const hideFloatingHomeLink = homeLinkFloating && menuOpen;

  return (
    <section className="page-hero" id="top" aria-labelledby="page-hero-title">
      <Photo
        base={image}
        mobileBase={mobileImage}
        className="page-hero__background"
        alt={imageAlt}
        fetchPriority="high"
      />
      <div className="page-hero__shade" aria-hidden="true" />

      <div className="page-shell page-hero__content">
        <div className="page-hero__back-slot" ref={homeLinkSlotRef}>
          <a
            className={`page-hero__back${homeLinkFloating ? " is-floating" : ""}${hideFloatingHomeLink ? " is-menu-hidden" : ""}`}
            href="/"
            aria-hidden={hideFloatingHomeLink ? "true" : undefined}
            tabIndex={hideFloatingHomeLink ? -1 : undefined}
          >
            <ArrowLeft size={16} weight="regular" /> Главная
          </a>
        </div>
        <div className="page-hero__copy">
          <p className="section-label section-label--light">{label}</p>
          <h1 id="page-hero-title">{title}</h1>
          <p>{text}</p>
          <div className="page-hero__cta-anchor" ref={planAnchorRef}>
            {showPlanCta ? <PlanCta onClick={onPlan} /> : null}
          </div>
        </div>
        <a className="page-hero__scroll" href={`#${targetId}`}>
          Смотреть раздел <ArrowDown size={16} weight="regular" />
        </a>
      </div>
    </section>
  );
}
