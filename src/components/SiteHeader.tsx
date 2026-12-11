"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  INDUSTRY_PIXEL_MATRICES,
  SITE_HEADER_CONFIG,
  type CapabilityNavItem,
} from "@/lib/site-config";

function CapabilityIcon({ iconKey }: { iconKey: CapabilityNavItem["iconKey"] }) {
  switch (iconKey) {
    case "branding":
      return (
        <svg
          className="ic"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
        </svg>
      );
    case "retainer":
      return (
        <svg
          className="ic"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" />
          <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
        </svg>
      );
    case "web":
      return (
        <svg
          className="ic"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M8 21h8M12 17v4M3 8h18" />
        </svg>
      );
    case "growth":
      return (
        <svg
          className="ic"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 19V5M4 19h17" />
          <path d="m7 15 4-4 3 2 6-7" />
          <path d="M15 6h5v5" />
        </svg>
      );
    case "films":
      return (
        <svg
          className="ic"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m10 9 5 3-5 3V9Z" />
        </svg>
      );
  }
}

function normalizePath(p: string): string {
  const clean = p.replace(/\/+$/, "");
  return clean || "/";
}

function isRouteMatch(pathname: string, targetHref: string): boolean {
  const current = normalizePath(pathname);
  const target = normalizePath(targetHref);
  if (target === "/") {
    return current === "/";
  }
  return current === target || current.startsWith(`${target}/`);
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const headerRef = useRef<HTMLElement>(null);
  const [openMenu, setOpenMenu] = useState<"cap" | "ind" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSub, setMobileSub] = useState<"cap" | "ind" | null>(null);

  const isCapCurrent = SITE_HEADER_CONFIG.capabilities.some((item) =>
    isRouteMatch(pathname, item.href)
  );
  const isIndCurrent = SITE_HEADER_CONFIG.industries.some((item) =>
    isRouteMatch(pathname, item.href)
  );

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
        setMobileOpen(false);
        setMobileSub(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
        setMobileSub(null);
      }
    }

    document.addEventListener("click", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function closeAllMenus() {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileSub(null);
  }

  return (
    <>
      <div className="container">
        <div className="header-top-bar">
          <div className="header-container">
            <ul className="header-top-contacts">
              <li className="header-top-contact-item">
                <a
                  href={SITE_HEADER_CONFIG.phoneHref}
                  className="header-top-contact-link"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M8.4583 3.79167C8.88831 3.87556 9.31518 4.0652 9.62497 4.375C9.93477 4.6848 10.1244 5.11166 10.2083 5.54167M8.74997 1.75C9.64336 1.84925 10.4473 2.28146 11.0833 2.91667C11.7193 3.55188 12.1496 4.35673 12.25 5.25M12.2496 9.61139V11.1921C12.2521 11.7963 11.7088 12.3009 11.0987 12.2459C5.83333 12.25 1.75 8.12874 1.75412 2.89869C1.69918 2.29189 2.20125 1.75062 2.80473 1.75005H4.38856C4.64478 1.74753 4.89317 1.83808 5.08743 2.00482C5.63974 2.47887 5.99499 4.08787 5.85831 4.7275C5.75159 5.22688 5.24819 5.57625 4.90595 5.91782C5.6575 7.23694 6.75188 8.32915 8.07361 9.07922C8.41586 8.73765 8.76593 8.23525 9.2663 8.12874C9.90819 7.99212 11.5275 8.34788 11.9997 8.90402C12.1671 9.10124 12.2561 9.35298 12.2496 9.61139Z"
                      stroke="#000"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{SITE_HEADER_CONFIG.phoneDisplay}</span>
                </a>
              </li>
              <li className="header-top-contact-item">
                <a
                  href={SITE_HEADER_CONFIG.emailHref}
                  className="header-top-contact-link"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M2.625 4.125L7.93934 9.43934C8.52513 10.0251 9.47487 10.0251 10.0607 9.43934L15.375 4.125M3 14.25H15C15.4142 14.25 15.75 13.9142 15.75 13.5V4.5C15.75 4.08579 15.4142 3.75 15 3.75H3C2.58579 3.75 2.25 4.08579 2.25 4.5V13.5C2.25 13.9142 2.58579 14.25 3 14.25Z"
                      stroke="#000"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{SITE_HEADER_CONFIG.emailDisplay}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <header
        ref={headerRef}
        className="hdr"
        id="site-header"
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            setOpenMenu(null);
          }
        }}
        style={
          {
            "--hdr-active-bg": SITE_HEADER_CONFIG.colors.activeBg,
            "--hdr-active-text": SITE_HEADER_CONFIG.colors.activeText,
            "--hdr-intro-bg": SITE_HEADER_CONFIG.colors.introBg,
          } as React.CSSProperties
        }
      >
        <div className="wrap container hdr-in">
          <Link
            className="logo"
            href={SITE_HEADER_CONFIG.logoHref}
            aria-label={SITE_HEADER_CONFIG.logoAlt}
            onClick={closeAllMenus}
          >
            <img
              src={SITE_HEADER_CONFIG.logoUrl}
              alt={SITE_HEADER_CONFIG.logoAlt}
            />
          </Link>

          <nav className="nav" aria-label="Main navigation">
            <button
              className={`nav-i${openMenu === "cap" ? " on" : ""}`}
              type="button"
              data-menu-toggle="cap"
              aria-controls="mega-cap"
              aria-expanded={openMenu === "cap"}
              aria-current={isCapCurrent ? "page" : undefined}
              onPointerEnter={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  window.matchMedia("(min-width: 1101px)").matches
                ) {
                  setOpenMenu("cap");
                }
              }}
              onClick={() =>
                setOpenMenu((prev) => (prev === "cap" ? null : "cap"))
              }
            >
              Capabilities
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <button
              className={`nav-i${openMenu === "ind" ? " on" : ""}`}
              type="button"
              data-menu-toggle="ind"
              aria-controls="mega-ind"
              aria-expanded={openMenu === "ind"}
              aria-current={isIndCurrent ? "page" : undefined}
              onPointerEnter={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  window.matchMedia("(min-width: 1101px)").matches
                ) {
                  setOpenMenu("ind");
                }
              }}
              onClick={() =>
                setOpenMenu((prev) => (prev === "ind" ? null : "ind"))
              }
            >
              Industries
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {SITE_HEADER_CONFIG.navLinks.map((item) => (
              <Link
                key={item.href}
                className="nav-i"
                href={item.href}
                aria-current={
                  isRouteMatch(pathname, item.href) ? "page" : undefined
                }
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") {
                    setOpenMenu(null);
                  }
                }}
                onClick={closeAllMenus}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            className="btn hdr-cta"
            href={SITE_HEADER_CONFIG.contactCtaHref}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") {
                setOpenMenu(null);
              }
            }}
            onClick={closeAllMenus}
          >
            {SITE_HEADER_CONFIG.contactCtaLabel}
            <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </Link>

          <button
            className="burger"
            id="mobile-menu-button"
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-controls="mobile-nav"
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((prev) => {
                const next = !prev;
                if (!next) setMobileSub(null);
                return next;
              });
              setOpenMenu(null);
            }}
          >
            <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>

        {/* Capabilities mega menu */}
        <div
          className={`mega${openMenu === "cap" ? " open" : ""}`}
          id="mega-cap"
          aria-hidden={openMenu !== "cap"}
        >
          <div className="mega-card">
            <div className="mega-intro">
              <p className="eyebrow">
                {SITE_HEADER_CONFIG.capabilitiesIntro.eyebrow}
              </p>
              <h3>{SITE_HEADER_CONFIG.capabilitiesIntro.heading}</h3>
              <p className="mi-t">
                {SITE_HEADER_CONFIG.capabilitiesIntro.description}
              </p>
              <span className="mi-px" aria-hidden="true">
                <i />
                <i />
                <i style={{ background: "#ED9D21" }} />
                <i />
                <i style={{ background: "#CEC4EA" }} />
                <i style={{ background: "#5C489C" }} />
                <i style={{ background: "#CEC4EA" }} />
                <i style={{ background: "#5C489C" }} />
                <i style={{ background: "#5C489C" }} />
              </span>
            </div>
            <ul className="mega-grid" id="mega-cap-items">
              {SITE_HEADER_CONFIG.capabilities.map((cap) => (
                <li key={cap.href}>
                  <Link
                    className="mega-item"
                    href={cap.href}
                    aria-current={
                      isRouteMatch(pathname, cap.href) ? "page" : undefined
                    }
                    onClick={closeAllMenus}
                  >
                    <span
                      className="ichip"
                      style={{
                        background: cap.accentColor,
                        color: cap.iconColor,
                      }}
                    >
                      <CapabilityIcon iconKey={cap.iconKey} />
                    </span>
                    <span>
                      <b>{cap.label}</b>
                      <span className="d">{cap.description}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Industries mega menu */}
        <div
          className={`mega${openMenu === "ind" ? " open" : ""}`}
          id="mega-ind"
          aria-hidden={openMenu !== "ind"}
        >
          <div className="mega-card">
            <div className="mega-intro">
              <p className="eyebrow">
                {SITE_HEADER_CONFIG.industriesIntro.eyebrow}
              </p>
              <h3>{SITE_HEADER_CONFIG.industriesIntro.heading}</h3>
              <p className="mi-t">
                {SITE_HEADER_CONFIG.industriesIntro.description}
              </p>
            </div>
            <ul className="mega-grid" id="mega-ind-items">
              {SITE_HEADER_CONFIG.industries.map((ind) => {
                const pixels = INDUSTRY_PIXEL_MATRICES[ind.patternKey];
                return (
                  <li key={ind.href}>
                    <Link
                      className="mega-item"
                      href={ind.href}
                      aria-current={
                        isRouteMatch(pathname, ind.href) ? "page" : undefined
                      }
                      onClick={closeAllMenus}
                    >
                      <span className="pxm" aria-hidden="true">
                        {pixels.map((bit, idx) => (
                          <i
                            key={idx}
                            style={
                              bit === 1
                                ? { background: ind.accentColor }
                                : undefined
                            }
                          />
                        ))}
                      </span>
                      <span>
                        <b>{ind.label}</b>
                        <span
                          className="d"
                          dangerouslySetInnerHTML={{
                            __html: ind.descriptionHtml,
                          }}
                        />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Mobile navigation */}
        <div
          className={`mnav${mobileOpen ? " open" : ""}`}
          id="mobile-nav"
        >
          <div>
            <button
              className="mnav-row"
              type="button"
              data-mobile-toggle="cap"
              aria-controls="mobile-cap-items"
              aria-expanded={mobileSub === "cap"}
              onClick={() =>
                setMobileSub((prev) => (prev === "cap" ? null : "cap"))
              }
            >
              Capabilities
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <div
              className="mnav-sub"
              id="mobile-cap-items"
              hidden={mobileSub !== "cap"}
            >
              {SITE_HEADER_CONFIG.capabilities.map((cap) => (
                <Link
                  key={cap.href}
                  href={cap.href}
                  aria-current={
                    isRouteMatch(pathname, cap.href) ? "page" : undefined
                  }
                  onClick={closeAllMenus}
                >
                  <i style={{ background: cap.accentColor }} />
                  {cap.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <button
              className="mnav-row"
              type="button"
              data-mobile-toggle="ind"
              aria-controls="mobile-ind-items"
              aria-expanded={mobileSub === "ind"}
              onClick={() =>
                setMobileSub((prev) => (prev === "ind" ? null : "ind"))
              }
            >
              Industries
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <div
              className="mnav-sub"
              id="mobile-ind-items"
              hidden={mobileSub !== "ind"}
            >
              {SITE_HEADER_CONFIG.industries.map((ind) => (
                <Link
                  key={ind.href}
                  href={ind.href}
                  aria-current={
                    isRouteMatch(pathname, ind.href) ? "page" : undefined
                  }
                  onClick={closeAllMenus}
                >
                  <i style={{ background: ind.accentColor }} />
                  {ind.label}
                </Link>
              ))}
            </div>
          </div>

          {SITE_HEADER_CONFIG.navLinks.map((item) => (
            <Link
              key={item.href}
              className="mnav-row"
              href={item.href}
              aria-current={
                isRouteMatch(pathname, item.href) ? "page" : undefined
              }
              onClick={closeAllMenus}
            >
              {item.label}
            </Link>
          ))}

          <Link
            className="btn mnav-cta"
            href={SITE_HEADER_CONFIG.contactCtaHref}
            onClick={closeAllMenus}
          >
            {SITE_HEADER_CONFIG.contactCtaLabel}
            <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </header>
    </>
  );
}
