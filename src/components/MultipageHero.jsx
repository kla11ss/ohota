import { ArrowDown, ArrowRight } from "@phosphor-icons/react";
import { sitePhotos } from "../gallery.js";
import { PlanCta } from "./PlanCta.jsx";
import { Photo } from "./Photo.jsx";

const stories = [
  {
    label: "Охота",
    meta: "Индивидуальная программа",
    href: "/hunting",
    image: sitePhotos.heroHunting,
  },
  {
    label: "Рыбалка и природа",
    meta: "Природный отдых и экскурсия по вольерам",
    href: "/nature",
    image: sitePhotos.heroFishing,
  },
  {
    label: "Размещение",
    meta: "Номера и коттедж",
    href: "/stay",
    image: sitePhotos.heroStay,
    objectPosition: "50% 55%",
  },
];

export function MultipageHero({ onPlan, planAnchorRef, showPlanCta }) {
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
          «Великовское» — охота, рыбалка, размещение, природный отдых и экскурсия по
          вольерам на левом берегу Волги по индивидуальной программе.
        </p>
        <div className="hero__cta-anchor" ref={planAnchorRef}>
          {showPlanCta ? <PlanCta onClick={onPlan} /> : null}
        </div>
      </div>

      <div className="hero__stories" aria-label="Основные направления">
        <div className="hero__stories-intro">
          <span>Одна поездка</span>
          <p>Выберите главное направление — остальные детали добавим при планировании</p>
        </div>
        <div className="hero__stories-grid">
          {stories.map((story) => (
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
        О хозяйстве <ArrowDown size={16} weight="regular" />
      </a>

      <h1 className="hero__wordmark" id="hero-title">
        ВЕЛИКОВСКОЕ
      </h1>
    </section>
  );
}
