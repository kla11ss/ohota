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
  onPlan,
  planAnchorRef,
  showPlanCta,
}) {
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
        <a className="page-hero__back" href="/">
          <ArrowLeft size={16} weight="regular" /> Главная
        </a>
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
