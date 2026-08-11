import { useEffect, useRef } from "react";
import { ArrowRight, House, List, Phone, X } from "@phosphor-icons/react";
import { useFocusTrap } from "../hooks/useFocusTrap.js";
import { PlanCta } from "./PlanCta.jsx";

const multipageNavItems = [
  { label: "Главная", href: "/" },
  { label: "Охота", href: "/hunting" },
  { label: "Рыбалка и природа", href: "/nature" },
  { label: "Размещение", href: "/stay" },
  { label: "Галерея", href: "/gallery" },
  { label: "Контакты", href: "/#contact" },
];

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
}

export function MultipageHeader({
  menuOpen,
  onMenuToggle,
  onMenuClose,
  onPlan,
  pathname,
  showFloatingPlanCta,
}) {
  const headerRef = useRef(null);
  const currentPath = normalizePath(pathname);
  const handleNav = () => onMenuClose();
  useFocusTrap(menuOpen, headerRef, onMenuClose);

  useEffect(() => {
    const background = [document.querySelector("main"), document.querySelector(".site-footer")];
    background.forEach((element) => element?.toggleAttribute("inert", menuOpen));
    return () => background.forEach((element) => element?.removeAttribute("inert"));
  }, [menuOpen]);

  return (
    <header className="site-header" ref={headerRef}>
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={onMenuToggle}
      >
        <span>{menuOpen ? "Закрыть" : "Меню"}</span>
        {menuOpen ? <X size={16} weight="regular" /> : <List size={17} weight="regular" />}
      </button>

      {showFloatingPlanCta && !menuOpen ? (
        <div className="floating-plan-cta">
          <PlanCta onClick={onPlan} variant="floating" />
        </div>
      ) : null}

      <div
        id="site-menu"
        className={`menu-panel ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="menu-panel__top">
          <a href="/" onClick={handleNav} tabIndex={menuOpen ? 0 : -1}>
            <House size={15} weight="regular" />
            Охота, рыбалка и отдых на Волге
          </a>
          <span>Село Великовское</span>
        </div>

        <nav className="menu-panel__nav" aria-label="Основная навигация">
          {multipageNavItems.map((item, index) => {
            const isCurrent = currentPath === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                onClick={handleNav}
                tabIndex={menuOpen ? 0 : -1}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.label}</strong>
                <ArrowRight size={18} weight="light" />
              </a>
            );
          })}
        </nav>

        <div className="menu-panel__actions">
          <button type="button" className="text-link text-link--light" onClick={onPlan} tabIndex={menuOpen ? 0 : -1}>
            Запланировать поездку <ArrowRight size={17} weight="regular" />
          </button>
          <a href="tel:+79200201516" className="menu-phone" tabIndex={menuOpen ? 0 : -1}>
            <Phone size={16} weight="regular" />
            +7 920 020-15-16
          </a>
        </div>
      </div>

      {menuOpen ? (
        <button
          className="menu-scrim"
          type="button"
          tabIndex={-1}
          aria-label="Закрыть меню"
          onClick={onMenuClose}
        />
      ) : null}
    </header>
  );
}
