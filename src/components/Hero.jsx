import { ArrowDown, ArrowRight } from "@phosphor-icons/react";
import { heroStories } from "../content.js";
import { sitePhotos } from "../gallery.js";
import { PlanCta } from "./PlanCta.jsx";
import { Photo } from "./Photo.jsx";

export function Hero({ onPlan, planAnchorRef, showPlanCta }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <Photo
        base={sitePhotos.heroDesktop}
        mobileBase={sitePhotos.heroMobile}
        className="hero__background"
        alt="Живая природа и лесные маршруты хозяйства"
        fetchPriority="high"
      />

      <div className="hero__copy">
        <p className="hero__location">Нижегородское Заволжье</p>
        <p>
          «Великовское» — охота, рыбалка, размещение и природный отдых на левом берегу
          Волги по индивидуальной программе.
        </p>
        <div className="hero__cta-anchor" ref={planAnchorRef}>
          {showPlanCta ? <PlanCta onClick={onPlan} /> : null}
        </div>
      </div>

      <div className="hero__stories" aria-label="Основные направления">
        <div className="hero__stories-intro">
          <span>Одна поездка</span>
          <p>Несколько способов прожить Заволжье</p>
        </div>
        <div className="hero__stories-grid">
          {heroStories.map((story) => (
            <a className="story-card" href={story.href} key={story.label}>
              <Photo
                base={story.image}
                pictureClassName="story-card__picture"
                alt=""
                style={{ objectPosition: story.objectPosition }}
              />
              <span className="story-card__label">
                <strong>{story.label}</strong>
                <small>{story.meta}</small>
              </span>
              <ArrowRight size={16} weight="regular" />
            </a>
          ))}
        </div>
      </div>

      <a className="hero__scroll" href="#intro">
        Листайте <ArrowDown size={16} weight="regular" />
      </a>

      <h1 className="hero__wordmark" id="hero-title">
        ВЕЛИКОВСКОЕ
      </h1>
    </section>
  );
}
