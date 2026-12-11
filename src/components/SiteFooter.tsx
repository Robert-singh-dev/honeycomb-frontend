"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { FooterEnquiryForm } from "@/components/FooterEnquiryForm";
import { SITE_FOOTER_CONFIG } from "@/lib/site-config";

export function SiteFooter({ yearSlot }: { yearSlot?: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isClosing, setIsClosing] = useState(false);

  function openEnquiryModal() {
    const panel = dialogRef.current;
    if (!panel || panel.open) return;
    setIsClosing(false);
    panel.showModal();
  }

  async function closeEnquiryModal() {
    const panel = dialogRef.current;
    if (!panel || !panel.open || isClosing) return;
    setIsClosing(true);

    const animations = panel.getAnimations?.() ?? [];
    const slideOut = animations.find(
      (a) => (a as CSSAnimation).animationName === "hc-enquiry-slide-out"
    );
    if (slideOut) {
      await Promise.allSettled([slideOut.finished]);
    }
    panel.close();
    setIsClosing(false);
  }

  return (
    <>
      <section className="Nes_form_footer_wrapper" id="contact">
        <div className="container">
          <div className="row align-items-center gy-4 justify-content-between">
            <div className="col-12 col-lg-6">
              <h2 className="Nes_form_footer_heading">Enquire Now</h2>

              {SITE_FOOTER_CONFIG.offices.map((office) => (
                <div key={office.city} className="Nes_form_footer_office_block">
                  <h3 className="Nes_form_footer_city_title">
                    {office.city}{" "}
                    <span className="Nes_form_footer_office_type">
                      {office.type}
                    </span>
                  </h3>
                  <ul className="Nes_form_footer_info_list">
                    <li className="Nes_form_footer_info_item">
                      <a
                        href={office.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="addrews"
                      >
                        <i className="bi bi-geo-alt" />
                        <span>
                          {office.addressLines[0]}
                          <span className="d-md-block">
                            {office.addressLines[1]}
                            {office.addressLines[2] && (
                              <span className="d-md-block">
                                {office.addressLines[2]}
                              </span>
                            )}
                          </span>
                        </span>
                      </a>
                    </li>
                    <li className="Nes_form_footer_info_item">
                      <i className="bi bi-telephone-outbound" />
                      <a href={office.phoneHref}>{office.phone}</a>
                    </li>
                    <li className="Nes_form_footer_info_item">
                      <i className="bi bi-envelope" />
                      <span>
                        {office.emails.map((email, idx) => (
                          <span key={email}>
                            {idx > 0 ? " | " : ""}
                            <a href={`mailto:${email}`}>{email}</a>
                          </span>
                        ))}
                      </span>
                    </li>
                  </ul>
                </div>
              ))}
            </div>

            <div className="col-12 col-lg-6">
              <div className="Nes_form_footer_card">
                <h3 className="Nes_form_footer_card_title">
                  Drop a message, and let us help!
                </h3>
                <FooterEnquiryForm unitTag="wpcf7-f19327-o1" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="ftr">
        <div className="wrap container">
          <div className="ftr-top row g-4">
            <div className="ftr-brand col-12 col-lg-3">
              <Link
                className="logo"
                href="/"
                aria-label={SITE_FOOTER_CONFIG.logoAlt}
              >
                <img
                  width={1237}
                  height={177}
                  src={SITE_FOOTER_CONFIG.logoUrl}
                  className="ftr-logo-img"
                  alt={SITE_FOOTER_CONFIG.logoAlt}
                  decoding="async"
                  loading="lazy"
                />
              </Link>
              <Link className="btn btn-inv" href={SITE_FOOTER_CONFIG.ctaHref}>
                <span>{SITE_FOOTER_CONFIG.ctaLabel}</span>
                <svg
                  className="ic"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            <div className="col-6 col-lg-2">
              <p className="ftr-h">Navigate</p>
              <ul>
                {SITE_FOOTER_CONFIG.navigate.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-6 col-lg-2">
              <p className="ftr-h">Services</p>
              <ul id="footer-services">
                {SITE_FOOTER_CONFIG.services.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-6 col-lg-2">
              <p className="ftr-h">Industries</p>
              <ul id="footer-industries">
                {SITE_FOOTER_CONFIG.industries.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-6 col-lg-3">
              <p className="ftr-h">Contact</p>
              <ul>
                <li className="ph">
                  <a href={`mailto:${SITE_FOOTER_CONFIG.contactEmail}`}>
                    {SITE_FOOTER_CONFIG.contactEmail}
                  </a>
                </li>
                <li className="ph">
                  <a
                    href={`tel:${SITE_FOOTER_CONFIG.contactPhone.replace(/[^0-9+]/g, "")}`}
                  >
                    {SITE_FOOTER_CONFIG.contactPhone}
                  </a>
                </li>
                <li className="ph">{SITE_FOOTER_CONFIG.contactAddress}</li>
              </ul>

              <div className="ftr-social" style={{ marginTop: 28 }}>
                <p className="ftr-h">Follow</p>
                <ul className="d-flex align-items-center g-3">
                  {SITE_FOOTER_CONFIG.social.map((soc) => (
                    <li key={soc.href}>
                      <a
                        className="ph"
                        href={soc.href}
                        aria-label={soc.label}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {soc.iconUrl && (
                          <img src={soc.iconUrl} alt={soc.alt} />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="ftr-bot text-center justify-content-between">
            <span>
              &copy; {yearSlot ?? "2026"} Honeycomb. All rights reserved.
            </span>
            <span className="pp_lijnk">
              <Link href="/privacy-policy/">Privacy Policy</Link>
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Side Enquiry Tab */}
      <button
        type="button"
        id="hc-enquiry-open"
        className="hc-enquiry-tab"
        aria-haspopup="dialog"
        aria-controls="hc-enquiry-panel"
        onClick={openEnquiryModal}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M5 3.5h14a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-8l-6 4v-4a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" />
          <path d="M7.5 8.5h9m-9 4h6" />
        </svg>
        <span>Enquire Now</span>
      </button>

      {/* Slide-out Enquiry Dialog */}
      <dialog
        ref={dialogRef}
        id="hc-enquiry-panel"
        aria-labelledby="hc-enquiry-title"
        className={isClosing ? "is-closing" : undefined}
        onCancel={(e) => {
          e.preventDefault();
          void closeEnquiryModal();
        }}
        onClick={(e) => {
          if (e.target !== dialogRef.current) return;
          const bounds = dialogRef.current.getBoundingClientRect();
          const outside =
            e.clientX < bounds.left ||
            e.clientX >= bounds.right ||
            e.clientY < bounds.top ||
            e.clientY >= bounds.bottom;
          if (outside) {
            void closeEnquiryModal();
          }
        }}
      >
        <div className="hc-enquiry-content">
          <div className="hc-enquiry-header">
            <h2 id="hc-enquiry-title">Enquire Now</h2>
            <button
              type="button"
              className="hc-enquiry-close"
              aria-label="Close enquiry form"
              onClick={() => void closeEnquiryModal()}
            >
              &times;
            </button>
          </div>
          <FooterEnquiryForm unitTag="wpcf7-f19327-o2" />
        </div>
      </dialog>

      {/* WhatsApp Floating Action Button */}
      <a
        className="anamala-whatsapp-button"
        href={SITE_FOOTER_CONFIG.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Honeycomb India on WhatsApp (opens in a new tab)"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L4 20l.9-3.8a8.5 8.5 0 1 1 15.6-4.5Z" />
          <path
            d="M9 8.1c.3-.2.6-.1.7.2l.8 1.7c.1.2 0 .5-.2.7l-.5.5a6.1 6.1 0 0 0 3 3l.6-.7c.2-.2.4-.2.7-.1l1.6.8c.3.1.4.4.3.7-.3.9-1 1.4-1.9 1.3-2.9-.4-5.8-3.1-6.2-6.1-.1-.8.3-1.5 1.1-2Z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </a>
    </>
  );
}
