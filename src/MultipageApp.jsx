import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CookieNotice } from "./components/CookieNotice.jsx";
import { GalleryLightbox } from "./components/GalleryLightbox.jsx";
import { MultipageHeader } from "./components/MultipageHeader.jsx";
import { PhotoLightbox } from "./components/PhotoLightbox.jsx";
import { SiteFooter } from "./components/SiteFooter.jsx";
import { TripModal } from "./components/TripModal.jsx";
import { readCookieConsent, writeCookieConsent } from "./cookies.js";
import {
  GalleryPage,
  HomeFaq,
  HomePage,
  HuntingPage,
  NaturePage,
  NotFoundPage,
  routeMeta,
  StayPage,
} from "./pages/SitePages.jsx";

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
}

function readPathname() {
  return typeof window === "undefined" ? "/" : normalizePath(window.location.pathname);
}

export function MultipageApp() {
  const requestedPathname = readPathname();
  const isLegacyContactsPath = requestedPathname === "/contacts";
  const pathname = isLegacyContactsPath ? "/" : requestedPathname;
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [planView, setPlanView] = useState("trip");
  const [planStayId, setPlanStayId] = useState("hotel-room");
  const [planRoomType, setPlanRoomType] = useState("double");
  const [galleryView, setGalleryView] = useState(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [photoViewer, setPhotoViewer] = useState(null);
  const [cookieConsent, setCookieConsent] = useState(readCookieConsent);
  const [floatingPlanCta, setFloatingPlanCta] = useState(() => (
    typeof window !== "undefined"
    && window.location.hash !== ""
    && window.location.hash !== "#top"
  ));
  const shellRef = useRef(null);
  const planAnchorRef = useRef(null);
  const galleryReturnFocusRef = useRef(null);
  const galleryReturnFocusIdRef = useRef(null);
  const photoReturnFocusRef = useRef(null);

  useLayoutEffect(() => {
    if (!isLegacyContactsPath) return;

    window.history.replaceState(window.history.state, "", "/#contact");
  }, [isLegacyContactsPath]);

  useEffect(() => {
    const meta = routeMeta[pathname] ?? {
      title: "Страница не найдена — Великовское",
      description: "Охотхозяйство «Великовское».",
    };
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", meta.description);
  }, [pathname]);

  useLayoutEffect(() => {
    const anchor = planAnchorRef.current;
    if (!anchor) return undefined;

    let observer;
    let firstFrame;
    let secondFrame;

    const updateFromPosition = () => {
      setFloatingPlanCta(anchor.getBoundingClientRect().bottom <= 70);
    };

    const startTracking = () => {
      updateFromPosition();
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          ([entry]) => setFloatingPlanCta(entry.boundingClientRect.bottom <= 70),
          { root: null, rootMargin: "-70px 0px 0px 0px", threshold: [0, 1] },
        );
        observer.observe(anchor);
      } else {
        window.addEventListener("scroll", updateFromPosition, { passive: true });
      }
      window.addEventListener("resize", updateFromPosition, { passive: true });
      window.addEventListener("hashchange", updateFromPosition);
    };

    const scrollToInitialHashTarget = () => {
      const rawTargetId = window.location.hash.slice(1);
      if (!rawTargetId) return;
      let targetId = rawTargetId;
      try {
        targetId = decodeURIComponent(rawTargetId);
      } catch {
        // Keep the literal hash for malformed percent-encoding.
      }
      document.getElementById(targetId)?.scrollIntoView({ behavior: "instant", block: "start" });
    };

    const startsAtSectionHash = window.location.hash !== "" && window.location.hash !== "#top";
    if (startsAtSectionHash) {
      firstFrame = window.requestAnimationFrame(() => {
        scrollToInitialHashTarget();
        secondFrame = window.requestAnimationFrame(startTracking);
      });
    } else {
      startTracking();
    }

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      observer?.disconnect();
      window.removeEventListener("scroll", updateFromPosition);
      window.removeEventListener("resize", updateFromPosition);
      window.removeEventListener("hashchange", updateFromPosition);
    };
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle(
      "is-locked",
      menuOpen || planOpen || galleryView !== null || photoViewer !== null,
    );
    return () => document.body.classList.remove("is-locked");
  }, [galleryView, menuOpen, photoViewer, planOpen]);

  useLayoutEffect(() => {
    shellRef.current?.toggleAttribute("inert", planOpen || galleryView !== null || photoViewer !== null);
    return () => shellRef.current?.removeAttribute("inert");
  }, [galleryView, photoViewer, planOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closePlan = useCallback(() => {
    setPhotoViewer(null);
    setPlanOpen(false);
  }, []);
  const closeGallery = useCallback(() => {
    const returnFocusId = galleryReturnFocusIdRef.current;
    flushSync(() => setGalleryView(null));
    document.getElementById(returnFocusId)?.focus({ preventScroll: true });
    galleryReturnFocusRef.current = null;
    galleryReturnFocusIdRef.current = null;
  }, []);
  const toggleMenu = useCallback(() => setMenuOpen((value) => !value), []);
  const openPlan = useCallback(() => {
    setMenuOpen(false);
    galleryReturnFocusRef.current = null;
    galleryReturnFocusIdRef.current = null;
    setGalleryView(null);
    setPhotoViewer(null);
    setPlanView("trip");
    setPlanOpen(true);
  }, []);
  const openStayPlan = useCallback((stayId = "hotel-room", roomType = "double") => {
    setMenuOpen(false);
    galleryReturnFocusRef.current = null;
    galleryReturnFocusIdRef.current = null;
    setGalleryView(null);
    setPhotoViewer(null);
    setPlanStayId(stayId);
    setPlanRoomType(roomType ?? "double");
    setPlanView("stay");
    setPlanOpen(true);
  }, []);
  const openPhotoViewer = useCallback((photos, index, title, trigger = document.activeElement) => {
    photoReturnFocusRef.current = trigger;
    setPhotoViewer({ photos, index, title });
  }, []);
  const closePhotoViewer = useCallback(() => {
    const returnTarget = photoReturnFocusRef.current;
    flushSync(() => setPhotoViewer(null));
    returnTarget?.focus?.({ preventScroll: true });
    photoReturnFocusRef.current = null;
  }, []);
  const openGallery = useCallback((index = 0, trigger = document.activeElement) => {
    galleryReturnFocusRef.current = trigger;
    galleryReturnFocusIdRef.current = trigger?.id || null;
    setMenuOpen(false);
    setPlanOpen(false);
    setGalleryIndex(index);
    setGalleryView("photo");
  }, []);
  const openGalleryGrid = useCallback((trigger = document.activeElement) => {
    galleryReturnFocusRef.current = trigger;
    galleryReturnFocusIdRef.current = trigger?.id || null;
    setMenuOpen(false);
    setPlanOpen(false);
    setGalleryView("grid");
  }, []);
  const updateCookieConsent = useCallback((value) => {
    writeCookieConsent(value);
    setCookieConsent(value);
  }, []);

  const sharedPageProps = {
    menuOpen,
    onPlan: openPlan,
    planAnchorRef,
    showPlanCta: !floatingPlanCta,
  };

  let page;
  if (pathname === "/") {
    page = (
      <HomePage
        {...sharedPageProps}
        externalContentAllowed={cookieConsent === "all"}
        onAllowExternalContent={() => updateCookieConsent("all")}
      />
    );
  } else if (pathname === "/hunting") {
    page = <HuntingPage {...sharedPageProps} />;
  } else if (pathname === "/nature") {
    page = <NaturePage {...sharedPageProps} />;
  } else if (pathname === "/stay") {
    page = (
      <StayPage
        {...sharedPageProps}
        onBook={openStayPlan}
        onOpenPhotos={openPhotoViewer}
      />
    );
  } else if (pathname === "/gallery") {
    page = (
      <GalleryPage
        {...sharedPageProps}
        onOpenGallery={openGallery}
        onOpenGalleryGrid={openGalleryGrid}
      />
    );
  } else {
    page = <NotFoundPage {...sharedPageProps} />;
  }

  return (
    <>
      <div ref={shellRef}>
        <a className="skip-link" href="#main-content">Перейти к содержанию</a>
        <MultipageHeader
          menuOpen={menuOpen}
          onMenuToggle={toggleMenu}
          onMenuClose={closeMenu}
          onPlan={openPlan}
          pathname={pathname}
          showFloatingPlanCta={floatingPlanCta}
        />
        <main id="main-content">{page}</main>
        <SiteFooter>{isHome ? <HomeFaq /> : null}</SiteFooter>
      </div>
      <CookieNotice consent={cookieConsent} onConsentChange={updateCookieConsent} />
      <TripModal
        open={planOpen}
        initialView={planView}
        initialStayId={planStayId}
        initialRoomType={planRoomType}
        photoViewerOpen={photoViewer !== null}
        onOpenPhotos={openPhotoViewer}
        onClose={closePlan}
      />
      <GalleryLightbox
        open={galleryView !== null}
        view={galleryView ?? "grid"}
        index={galleryIndex}
        onIndexChange={setGalleryIndex}
        onOpenPhoto={(index) => {
          setGalleryIndex(index);
          setGalleryView("photo");
        }}
        onShowGrid={() => setGalleryView("grid")}
        onClose={closeGallery}
        returnFocusRef={galleryReturnFocusRef}
      />
      <PhotoLightbox
        open={photoViewer !== null}
        photos={photoViewer?.photos ?? []}
        index={photoViewer?.index ?? 0}
        title={photoViewer?.title ?? "Фотографии размещения"}
        onIndexChange={(nextIndex) => setPhotoViewer((current) => (
          current
            ? { ...current, index: typeof nextIndex === "function" ? nextIndex(current.index) : nextIndex }
            : current
        ))}
        onClose={closePhotoViewer}
        returnFocusRef={photoReturnFocusRef}
      />
    </>
  );
}
