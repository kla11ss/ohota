import { useState } from "react";
import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  MapPin,
  Phone,
  ShieldCheck,
} from "@phosphor-icons/react";
import { formatRubles, getStayById } from "../booking/catalog.js";
import {
  cottagePresentation,
  roomPresentations,
  stayOverviewPhotos,
} from "../accommodation.js";
import { sitePhotos } from "../gallery.js";
import {
  confirmationItems,
  directions,
  journeySteps,
  natureItems,
  stays,
} from "../content.js";
import {
  enclosureServices,
  huntingCategories,
  huntingConditions,
  huntingGallery,
  huntingIntro,
} from "../hunting.js";
import { JourneyRoadmap } from "./JourneyRoadmap.jsx";
import { Photo } from "./Photo.jsx";
import { PhotoCarousel } from "./PhotoCarousel.jsx";

function handleTabKey(event, items, activeId, onSelect, prefix) {
  const currentIndex = items.findIndex((item) => item.id === activeId);
  let nextIndex = currentIndex;

  if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % items.length;
  else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + items.length) % items.length;
  else if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = items.length - 1;
  else return;

  event.preventDefault();
  const nextId = items[nextIndex].id;
  onSelect(nextId);
  window.requestAnimationFrame(() => document.getElementById(`${prefix}-${nextId}`)?.focus());
}

export function IntroSection() {
  return (
    <section className="intro-section page-shell" id="intro" aria-labelledby="intro-title">
      <h2 className="section-label" id="intro-title">О хозяйстве</h2>
      <p className="intro-statement">
        Здесь охота задумана как путешествие: подготовка, сопровождение, проживание и
        время для тех, кто приехал вместе с вами.
      </p>
      <div className="intro-notes">
        <p>
          «Великовское» объединяет охоту, рыбалку, природные маршруты и отдых у Волги в
          одной программе.
        </p>
      </div>
    </section>
  );
}

export function DirectionsSection() {
  return (
    <section className="directions page-shell" id="directions" aria-labelledby="directions-title">
      <div className="section-head">
        <div>
          <p className="section-label">Основные направления</p>
          <h2 id="directions-title">Что можно объединить</h2>
        </div>
        <p>Программа собирается вокруг интересов всей группы, а не одной услуги.</p>
      </div>

      <div className="direction-list">
        {directions.map((direction) => (
          <a className="direction-row" href={direction.href} key={direction.number}>
            <span className="direction-row__number">{direction.number}</span>
            <div className="direction-row__copy">
              <h3>{direction.title}</h3>
              <p>{direction.text}</p>
            </div>
            <div className="direction-row__media">
              <Photo base={direction.image} alt={direction.alt} loading="lazy" />
              <ArrowRight size={18} weight="light" />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function TerritorySection() {
  return (
    <section className="territory" id="territory" aria-labelledby="territory-title">
      <Photo
        base={sitePhotos.territoryDesktop}
        mobileBase={sitePhotos.territoryMobile}
        className="territory__image"
        alt="Деревянный причал у широкого лесного водоёма"
        loading="lazy"
      />
      <div className="territory__panel">
        <p className="section-label section-label--light">Территория</p>
        <h2 id="territory-title">На левом берегу Волги</h2>
        <p>
          Село Великовское, Лысковский район Нижегородской области. Леса, пойменные
          протоки, острова, песчаные косы, старицы и лесные озёра.
        </p>
        <span className="territory__place">
          <MapPin size={17} weight="regular" /> Нижегородское Заволжье
        </span>
      </div>
    </section>
  );
}

function HuntingOfferCard({ offer }) {
  return (
    <article className={`hunting-offer-card${offer.rates.length >= 4 ? " hunting-offer-card--wide" : ""}`}>
      <header className="hunting-offer-card__head">
        {offer.group ? <p>{offer.group}</p> : null}
        <h4>{offer.animal}</h4>
      </header>
      <dl className="hunting-rates">
        {offer.rates.map((rate, index) => (
          <div className={rate.total ? "hunting-rate hunting-rate--total" : "hunting-rate"} key={`${offer.id}-${index}`}>
            <dt>{rate.age ?? rate.weight ?? rate.label ?? "Стоимость"}</dt>
            <dd>
              <strong>{rate.price}</strong>
              {rate.note ? <span>{rate.note}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
      {offer.note ? <p className="hunting-offer-card__note">{offer.note}</p> : null}
    </article>
  );
}

export function HuntingSection({ onPlan }) {
  const [categoryId, setCategoryId] = useState(huntingCategories[0].id);
  const activeCategory = huntingCategories.find((category) => category.id === categoryId) ?? huntingCategories[0];

  return (
    <section className="hunting-section page-shell" id="hunting" aria-labelledby="hunting-title">
      <PhotoCarousel
        autoplayMs={4000}
        className="hunting-gallery"
        horizontal
        label="Места охоты в Великовском"
        photos={huntingGallery}
        priorityFirst
        showCaption
      />

      <div className="hunting-intro">
        <div>
          <p className="section-label">Ключевая специализация</p>
          <h2 id="hunting-title">Охота в Великовском</h2>
        </div>
        <p>{huntingIntro}</p>
      </div>

      <div className="hunting-tabs" role="tablist" aria-label="Форматы охоты">
        {huntingCategories.map((category) => (
          <button
            type="button"
            role="tab"
            id={`hunting-tab-${category.id}`}
            aria-controls="hunting-panel"
            aria-selected={category.id === categoryId}
            tabIndex={category.id === categoryId ? 0 : -1}
            className={category.id === categoryId ? "is-active" : ""}
            onClick={() => setCategoryId(category.id)}
            onKeyDown={(event) => handleTabKey(
              event,
              huntingCategories,
              categoryId,
              setCategoryId,
              "hunting-tab",
            )}
            key={category.id}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div
        className="hunting-panel"
        role="tabpanel"
        id="hunting-panel"
        aria-labelledby={`hunting-tab-${categoryId}`}
      >
        <div className="hunting-panel__head">
          <h3>{activeCategory.label}</h3>
          <p>{activeCategory.notice}</p>
        </div>

        <div className="hunting-offer-grid">
          {activeCategory.offers.map((offer) => (
            <HuntingOfferCard offer={offer} key={offer.id} />
          ))}
        </div>

        {categoryId === "enclosure" ? (
          <aside className="hunting-services" aria-labelledby="hunting-services-title">
            <div>
              <p className="section-label">Оплачиваются отдельно</p>
              <h3 id="hunting-services-title">Дополнительные услуги</h3>
              <p>Эти услуги не включены в стоимость животного.</p>
            </div>
            <dl>
              {enclosureServices.map((service) => (
                <div key={service.id}>
                  <dt>{service.name}</dt>
                  <dd>{service.price}</dd>
                </div>
              ))}
            </dl>
          </aside>
        ) : null}
      </div>

      <aside className="hunting-conditions" aria-labelledby="hunting-conditions-title">
        <p className="section-label">Важно перед поездкой</p>
        <h3 id="hunting-conditions-title">{huntingConditions.title}</h3>
        <p>{huntingConditions.text}</p>
      </aside>

      <div className="hunting-action">
        <button type="button" className="pill-button" onClick={onPlan}>
          Уточнить условия охоты <ArrowRight size={17} weight="regular" />
        </button>
      </div>
    </section>
  );
}

export function JourneySection({ onPlan }) {
  return (
    <section className="journey" id="journey" aria-labelledby="journey-title">
      <div className="page-shell journey__inner">
        <div className="journey__head">
          <div>
            <p className="section-label section-label--light">Организация поездки</p>
            <h2 id="journey-title">От идеи до возвращения на базу</h2>
          </div>
        </div>

        <JourneyRoadmap items={journeySteps} onPlan={onPlan} />
      </div>
    </section>
  );
}

export function NatureSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="nature-section page-shell" id="nature" aria-labelledby="nature-title">
      <div className="nature-layout">
        <figure className="nature-media">
          <Photo
            base={sitePhotos.nature}
            alt="Лесная лестница, ведущая к берегу водоёма"
            loading="lazy"
          />
        </figure>

        <div className="nature-content">
          <p className="section-label">Рыбалка и природа</p>
          <h2 id="nature-title">Вода меняет ритм поездки</h2>
          <p className="nature-lead">
            Рыбалка — второе важное направление «Великовского» и самостоятельный сценарий
            для сопровождающих гостей.
          </p>

          <div className="nature-list">
            {natureItems.map((item, index) => (
              <button
                type="button"
                className={activeIndex === index ? "is-active" : ""}
                aria-expanded={activeIndex === index}
                aria-controls={`nature-detail-${index}`}
                onClick={() => setActiveIndex(index)}
                key={item.title}
              >
                <span className="nature-list__index">{String(index + 1).padStart(2, "0")}</span>
                <span className="nature-list__copy">
                  <strong>{item.title}</strong>
                  <small id={`nature-detail-${index}`} hidden={activeIndex !== index}>{item.text}</small>
                </span>
                <ArrowRight size={17} weight="light" />
              </button>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}

export function StaySection({ onBook, onOpenPhotos }) {
  const [activeStay, setActiveStay] = useState(stays[0].id);
  const stay = stays.find((item) => item.id === activeStay) ?? stays[0];
  const bookingStay = getStayById(stay.id);
  const overviewPhoto = activeStay === "cottage"
    ? stayOverviewPhotos.cottage
    : stayOverviewPhotos.rooms;
  const options = activeStay === "cottage" ? [cottagePresentation] : roomPresentations;

  return (
    <section className="stay-section" id="stay" aria-labelledby="stay-title">
      <div className="page-shell stay-section__head">
        <div>
          <p className="section-label">Размещение</p>
          <h2 id="stay-title">Вернуться в тёплый дом</h2>
        </div>
        <p>
          Выберите формат, который подойдёт вашей группе, — детали соберём в одном запросе.
        </p>
      </div>

      <div className="page-shell stay-layout">
        <figure className="stay-media" key={overviewPhoto.id}>
          <Photo
            base={overviewPhoto.base}
            avifSrcSet={overviewPhoto.avifSrcSet}
            webpSrcSet={overviewPhoto.webpSrcSet}
            sizes="(max-width: 700px) 94vw, 52vw"
            alt={overviewPhoto.alt}
            loading="lazy"
            style={{ objectPosition: overviewPhoto.objectPosition }}
          />
        </figure>

        <div className="stay-selector">
          <div className="stay-tabs" role="tablist" aria-label="Варианты размещения">
            {stays.map((item) => (
              <button
                type="button"
                role="tab"
                id={`stay-tab-${item.id}`}
                aria-controls="stay-panel"
                aria-selected={item.id === activeStay}
                tabIndex={item.id === activeStay ? 0 : -1}
                className={item.id === activeStay ? "is-active" : ""}
                onClick={() => setActiveStay(item.id)}
                onKeyDown={(event) => handleTabKey(event, stays, activeStay, setActiveStay, "stay-tab")}
                key={item.id}
              >
                {item.label}
              </button>
            ))}
          </div>

          <article
            className="stay-detail"
            role="tabpanel"
            id="stay-panel"
            aria-labelledby={`stay-tab-${activeStay}`}
          >
            <span className="stay-detail__status">Вариант размещения</span>
            <h3>{stay.stat}</h3>
            <p>{stay.text}</p>
            <div className="stay-detail__note">
              <CheckCircle size={18} weight="regular" />
              <span>{stay.note}</span>
            </div>
            <div className="stay-detail__booking">
              <div>
                <span>{activeStay === "cottage" ? "Коттедж целиком" : "Три типа номеров"}</span>
                <strong>
                  {formatRubles(bookingStay.pricePerNight)}
                  <small>{activeStay === "cottage" ? "за коттедж / сутки" : "за номер / сутки"}</small>
                </strong>
              </div>
              <button
                className="pill-button"
                type="button"
                onClick={() => onBook?.(stay.id, activeStay === "hotel-room" ? "double" : null)}
              >
                <CalendarBlank size={17} weight="regular" /> Выбрать даты
              </button>
            </div>
          </article>
        </div>
      </div>

      <div className={`page-shell stay-options${activeStay === "cottage" ? " stay-options--cottage" : ""}`}>
        {options.map((option) => (
          <article className="stay-option" key={option.id}>
            <div className="stay-option__copy">
              <span className="stay-detail__status">{activeStay === "cottage" ? "Дом для одной группы" : "Тип номера"}</span>
              <h3>{option.title}</h3>
              <strong className="stay-option__stat">{option.stat}</strong>
              <p>{option.description}</p>
              <div className="stay-option__footer">
                <span>{formatRubles(bookingStay.pricePerNight)} / сутки</span>
                <button
                  className="text-link"
                  type="button"
                  onClick={() => onBook?.(
                    activeStay,
                    activeStay === "hotel-room" ? option.id : null,
                  )}
                >
                  Выбрать размещение <ArrowRight size={17} weight="regular" aria-hidden="true" />
                </button>
              </div>
            </div>
            <PhotoCarousel
              photos={option.photos}
              label={`Фотографии: ${option.title}`}
              onOpen={(index, trigger) => onOpenPhotos?.(option.photos, index, option.title, trigger)}
            />
          </article>
        ))}
      </div>
    </section>
  );
}

export function HistorySection() {
  return (
    <section className="history-section" id="history" aria-labelledby="history-title">
      <div className="page-shell history-grid">
        <div className="history-number" aria-hidden="true">
          1673<span>*</span>
        </div>
        <div className="history-copy">
          <p className="section-label section-label--light">Историческая версия компании</p>
          <h2 id="history-title">Охотничья традиция Заволжья</h2>
          <p className="editorial-copy editorial-copy--light">
            По версии, изложенной компанией, история хозяйства связана с освоением
            заволжских угодий, лесными промыслами и указом царя Алексея Михайловича.
          </p>
          <p>
            Утверждение об основании в 1673 году и непрерывности существования не имеет в
            предоставленных материалах независимого архивного подтверждения. Поэтому мы
            показываем его только как часть исторического рассказа компании.
          </p>
          <span className="history-footnote">* Требует документального подтверждения</span>
        </div>
      </div>
    </section>
  );
}

export function TransparencySection() {
  return (
    <section className="transparency page-shell" id="transparency" aria-labelledby="transparency-title">
      <div className="transparency__intro">
        <p className="section-label">Важно перед поездкой</p>
        <h2 id="transparency-title">Что согласуем заранее</h2>
        <p>
          Сезон, правила, размещение и программа зависят от даты и состава группы. Соберём
          все актуальные условия в одном ответе до поездки.
        </p>
      </div>

      <div className="confirmation-list">
        {confirmationItems.map((item, index) => (
          <div className="confirmation-row" key={item}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <p>{item}</p>
            <ShieldCheck size={20} weight="light" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function ContactSection({ onPlan, externalContentAllowed, onAllowExternalContent }) {
  return (
    <section className="contact-section page-shell" id="contact" aria-labelledby="contact-title">
      <div className="contact-card contact-card--light">
        <p className="section-label">Индивидуальная программа</p>
        <h2 id="contact-title">Обсудить поездку</h2>
        <p>Оставьте запрос на охоту, рыбалку, размещение или отдых с семьёй.</p>
        <button type="button" className="pill-button" onClick={onPlan}>
          Составить запрос <ArrowRight size={17} weight="regular" />
        </button>
      </div>

      <div className="contact-card contact-card--photo">
        <Photo
          base={sitePhotos.contact}
          alt="Одноэтажный гостевой корпус вокруг зелёного двора"
          loading="lazy"
        />
        <div className="contact-card__photo-copy">
          <p className="section-label section-label--light">Подтверждённый контакт</p>
          <h2>Позвонить напрямую</h2>
          <a className="pill-button pill-button--light" href="tel:+79200201516">
            <Phone size={17} weight="regular" /> +7 920 020-15-16
          </a>
        </div>
      </div>

      <section className="contact-map" aria-labelledby="contact-map-title">
        <div className="contact-map__header">
          <div>
            <p className="section-label">Как добраться</p>
            <h2 id="contact-map-title">Великовское на карте</h2>
          </div>
          <a
            className="pill-button contact-map__link"
            href="https://yandex.ru/maps/org/okhotkhozyaystvo_velikovskoye/240564135810/?ll=45.363507%2C56.117931&z=14"
          >
            <MapPin size={17} weight="regular" /> Открыть в Яндекс Картах
          </a>
        </div>

        <div className="contact-map__frame" aria-live="polite">
          {externalContentAllowed ? (
            <iframe
              title="Охотхозяйство Великовское на Яндекс Картах"
              src="https://yandex.ru/map-widget/v1/?ll=45.352273%2C56.112002&z=13&pt=45.352273%2C56.112002%2Cpm2rdm"
              loading="lazy"
              allowFullScreen
            />
          ) : (
            <div className="contact-map__consent">
              <div>
                <p className="section-label">Внешний сервис</p>
                <h3>Загрузить Яндекс Карты</h3>
                <p>
                  Карта появится после вашего разрешения и может использовать cookie Яндекса.
                  Подробнее — в <a href="/cookie-policy.html">политике cookie</a>.
                </p>
              </div>
              <button type="button" className="pill-button" onClick={onAllowExternalContent}>
                Загрузить карту <MapPin size={17} weight="regular" />
              </button>
            </div>
          )}
        </div>
      </section>
    </section>
  );
}
