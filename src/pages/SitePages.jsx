import { FaqSection } from "../components/FaqSection.jsx";
import { GallerySection } from "../components/GallerySection.jsx";
import { HomeGalleryPreview } from "../components/HomeGalleryPreview.jsx";
import { MultipageHero } from "../components/MultipageHero.jsx";
import { PageHero } from "../components/PageHero.jsx";
import { ReviewsSection } from "../components/ReviewsSection.jsx";
import {
  ContactSection,
  HuntingSection,
  IntroSection,
  JourneySection,
  NatureSection,
  StaySection,
  TerritorySection,
  TransparencySection,
} from "../components/Sections.jsx";
import { sitePhotos } from "../gallery.js";

export const routeMeta = {
  "/": {
    title: "Охотхозяйство «Великовское»",
    description: "Охота, рыбалка, размещение и природный отдых на левом берегу Волги.",
  },
  "/hunting": {
    title: "Охота — Великовское",
    description: "Вольерная охота и охота в охотхозяйстве «Великовское».",
  },
  "/nature": {
    title: "Рыбалка и природа — Великовское",
    description: "Рыбалка, природный отдых и экскурсия по вольерам в Великовском.",
  },
  "/stay": {
    title: "Размещение — Великовское",
    description: "Номера и коттедж в охотхозяйстве «Великовское».",
  },
  "/gallery": {
    title: "Галерея — Великовское",
    description: "Настоящие фотографии природы, воды и животных Великовского.",
  },
  "/contacts": {
    title: "Контакты — Великовское",
    description: "Телефон, карта и маршрут до охотхозяйства «Великовское».",
  },
};

export function HomePage({
  onPlan,
  planAnchorRef,
  showPlanCta,
  externalContentAllowed,
  onAllowExternalContent,
}) {
  return (
    <>
      <MultipageHero onPlan={onPlan} planAnchorRef={planAnchorRef} showPlanCta={showPlanCta} />
      <IntroSection />
      <HomeGalleryPreview />
      <ReviewsSection />
      <TransparencySection />
      <div className="home-contact-preview">
        <ContactSection
          onPlan={onPlan}
          externalContentAllowed={externalContentAllowed}
          onAllowExternalContent={onAllowExternalContent}
        />
      </div>
    </>
  );
}

function DirectionHero(props) {
  return <PageHero {...props} />;
}

export function HuntingPage({ menuOpen, onPlan, planAnchorRef, showPlanCta }) {
  return (
    <>
      <DirectionHero
        image={sitePhotos.heroHunting}
        imageAlt="Стадо оленей у лесной опушки"
        label="Охота"
        title="Охота в Великовском"
        text="Вольерная охота и охота в угодьях с условиями, ценами и организацией поездки в одном разделе."
        targetId="hunting"
        menuOpen={menuOpen}
        onPlan={onPlan}
        planAnchorRef={planAnchorRef}
        showPlanCta={showPlanCta}
      />
      <HuntingSection onPlan={onPlan} />
      <JourneySection onPlan={onPlan} />
    </>
  );
}

export function NaturePage({ menuOpen, onPlan, planAnchorRef, showPlanCta }) {
  return (
    <>
      <DirectionHero
        image={sitePhotos.heroFishing}
        mobileImage={sitePhotos.territoryMobile}
        imageAlt="Деревянный причал у спокойной воды"
        label="Рыбалка и природа"
        title="Вода, лес и экскурсия по вольерам"
        text="Рыбалка, природный отдых и экскурсия по вольерам для самостоятельной поездки или общей программы группы."
        targetId="nature"
        menuOpen={menuOpen}
        onPlan={onPlan}
        planAnchorRef={planAnchorRef}
        showPlanCta={showPlanCta}
      />
      <NatureSection />
      <TerritorySection />
    </>
  );
}

export function StayPage({
  menuOpen,
  onPlan,
  onBook,
  onOpenPhotos,
  planAnchorRef,
  showPlanCta,
}) {
  return (
    <>
      <DirectionHero
        image={sitePhotos.heroStay}
        imageAlt="Гостевой дом охотхозяйства среди деревьев"
        label="Размещение"
        title="Номера и коттедж"
        text="Пять номеров трёх типов или отдельный коттедж — с фотографиями, ценами и запросом доступных дат."
        targetId="stay"
        menuOpen={menuOpen}
        onPlan={onPlan}
        planAnchorRef={planAnchorRef}
        showPlanCta={showPlanCta}
      />
      <StaySection onBook={onBook} onOpenPhotos={onOpenPhotos} />
    </>
  );
}

export function GalleryPage({
  menuOpen,
  onPlan,
  onOpenGallery,
  onOpenGalleryGrid,
  planAnchorRef,
  showPlanCta,
}) {
  return (
    <>
      <DirectionHero
        image={sitePhotos.territoryDesktop}
        mobileImage={sitePhotos.territoryMobile}
        imageAlt="Деревянный причал у лесного водоёма"
        label="Галерея"
        title="Природа Великовского"
        text="Живые фотографии леса, воды, открытых угодий и животных без постановки и посторонних изображений."
        targetId="gallery"
        menuOpen={menuOpen}
        onPlan={onPlan}
        planAnchorRef={planAnchorRef}
        showPlanCta={showPlanCta}
      />
      <GallerySection onOpen={onOpenGallery} onOpenAll={onOpenGalleryGrid} />
    </>
  );
}

export function ContactsPage({
  menuOpen,
  onPlan,
  planAnchorRef,
  showPlanCta,
  externalContentAllowed,
  onAllowExternalContent,
}) {
  return (
    <>
      <DirectionHero
        image={sitePhotos.contact}
        imageAlt="Гостевой корпус охотхозяйства Великовское"
        label="Контакты"
        title="Связаться и построить маршрут"
        text="Позвоните напрямую, отправьте запрос на поездку или откройте хозяйство на карте."
        targetId="contact"
        menuOpen={menuOpen}
        onPlan={onPlan}
        planAnchorRef={planAnchorRef}
        showPlanCta={showPlanCta}
      />
      <ContactSection
        onPlan={onPlan}
        externalContentAllowed={externalContentAllowed}
        onAllowExternalContent={onAllowExternalContent}
      />
    </>
  );
}

export function NotFoundPage({ menuOpen, onPlan, planAnchorRef, showPlanCta }) {
  return (
    <PageHero
      image={sitePhotos.heroDesktop}
      mobileImage={sitePhotos.heroMobile}
      imageAlt="Лесной водоём в Великовском"
      label="Страница не найдена"
      title="Вернуться в Великовское"
      text="Такой страницы нет. На главной можно выбрать охоту, рыбалку и природу или размещение."
      targetId="site-footer"
      menuOpen={menuOpen}
      onPlan={onPlan}
      planAnchorRef={planAnchorRef}
      showPlanCta={showPlanCta}
    />
  );
}

export function HomeFaq() {
  return <FaqSection />;
}
