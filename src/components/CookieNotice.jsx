export function CookieNotice({ consent, onConsentChange }) {
  if (consent !== null) return null;

  return (
    <aside className="cookie-notice" aria-label="Настройки cookie">
      <div className="cookie-notice__copy">
        <strong>Cookie на сайте</strong>
        <p>
          Мы используем обязательный cookie, чтобы сохранить ваш выбор. Яндекс Карты
          загрузятся только с вашего согласия. <a href="/cookie-policy.html">Подробнее</a>
        </p>
      </div>
      <div className="cookie-notice__actions">
        <button
          type="button"
          className="cookie-notice__secondary"
          onClick={() => onConsentChange("necessary")}
        >
          Отклонить
        </button>
        <button
          type="button"
          className="cookie-notice__primary"
          onClick={() => onConsentChange("all")}
        >
          Принять
        </button>
      </div>
    </aside>
  );
}
