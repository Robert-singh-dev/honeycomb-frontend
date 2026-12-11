"use client";

import { useEffect, useRef, useState } from "react";
import Swiper from "swiper";
import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/our_process.css";

export default function OurProcessSection(data: BaseSectionData) {
  const swiperRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<Swiper | null>(null);
  const [selectedPhase, setSelectedPhase] = useState(0);

  const sectionId = sanitizeSectionId(
    data.spacing_group?.section_id || data.section_id
  );
  const eyebrow = cleanText(data.eyebrow, "Our Process");
  const headingPrefix = cleanText(
    data.heading_prefix,
    "A clear process that keeps you in the loop from"
  );
  const headingHighlight = cleanText(data.heading_highlight, "start to finish.");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const leadText = cleanText(
    data.lead_text,
    "A simple, structured approach that moves from understanding your needs, to creating the right solution, to delivering work that’s on brand and ready to use."
  );

  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingHighlightColor = sanitizeCssColorOrValue(
    data.heading_highlight_color
  );
  const leadTextColor = sanitizeCssColorOrValue(data.lead_text_color);

  const phases = Array.isArray(data.phases)
    ? (data.phases as Array<Record<string, unknown>>)
    : [];

  useEffect(() => {
    const el = swiperRef.current;
    if (!el || phases.length === 0) return;

    const sw = new Swiper(el, {
      slidesPerView: "auto",
      spaceBetween: 24,
      speed: 1000,
      grabCursor: true,
      watchSlidesProgress: true,
      autoHeight: false,
      breakpoints: {
        320: { spaceBetween: 16 },
        768: { spaceBetween: 24 },
      },
      on: {
        slideChange(this: Swiper) {
          setSelectedPhase(this.activeIndex);
        },
      },
    });
    instanceRef.current = sw;

    return () => {
      sw.destroy(true, true);
      instanceRef.current = null;
    };
  }, [phases.length]);

  function pickPhase(index: number) {
    const clamped = Math.max(0, Math.min(phases.length - 1, index));
    setSelectedPhase(clamped);
    if (instanceRef.current && instanceRef.current.activeIndex !== clamped) {
      instanceRef.current.slideTo(clamped);
    }
  }

  return (
    <section className="sec" id={sectionId || undefined}>
      <div className="wrap container">
        <div className="pr-head">
          <div>
            {eyebrow && (
              <p
                className="eyebrow"
                style={eyebrowColor ? { color: eyebrowColor } : undefined}
              >
                {eyebrow}
              </p>
            )}
            <DynamicHeading tag={resolvedHeadingTag}
              className="h2"
              style={headingColor ? { color: headingColor } : undefined}
            >
              {headingPrefix}{" "}
              {headingHighlight && (
                <span
                  className="hl"
                  style={
                    headingHighlightColor
                      ? { color: headingHighlightColor }
                      : undefined
                  }
                >
                  {headingHighlight}
                </span>
              )}
            </DynamicHeading>
          </div>
          <span className="pr-div" aria-hidden="true" />
          {leadText && (
            <p
              className="lead"
              style={leadTextColor ? { color: leadTextColor } : undefined}
            >
              {leadText}
            </p>
          )}
        </div>
      </div>

      <div className="container-fluid pe-0">
        <div ref={swiperRef} className="pc-view swiper process-swiper">
          <div className="swiper-wrapper pc-track p0" id="process-track">
            {phases.map((phase, i) => {
              const chip =
                cleanText(phase.phase_chip) ||
                `Phase ${String(i + 1).padStart(2, "0")} / 03`;
              const titleLine = cleanText(phase.phase_title_line);
              const titleHl = cleanText(phase.phase_title_highlight);
              const color = cleanText(phase.phase_color, "#5C489C");
              const bgTint = cleanText(phase.phase_bg_tint, "#EEE8F7");
              const pLabel = cleanText(phase.process_label);
              const pDesc = cleanText(phase.process_description);
              const pImg = resolveSectionImage(
                phase.phase_image,
                "",
                `${titleLine} ${titleHl}`.trim()
              );
              const steps = Array.isArray(phase.phase_steps)
                ? (phase.phase_steps as Array<Record<string, unknown>>)
                : [];
              const isOn = i === selectedPhase;

              return (
                <article
                  key={i}
                  className={`swiper-slide pc${isOn ? " on" : ""}`}
                  data-process-index={i}
                  aria-label={`${chip}: ${titleLine} ${titleHl}`}
                >
                  <div className="pc-l">
                    <span
                      className="pc-chip"
                      style={{ background: bgTint, color }}
                    >
                      {chip}
                    </span>
                    <h3 className="pc-t">
                      <span>{titleLine}</span>
                      {titleHl && <span style={{ color }}>{titleHl}</span>}
                    </h3>
                    <div>
                      {pLabel && <p className="label">{pLabel}</p>}
                      {pDesc && <p className="pc-d">{pDesc}</p>}
                    </div>
                    <div className={`pc-art${i === 1 ? " a2" : ""}`}>
                      {pImg ? (
                        <img src={pImg.url} alt={pImg.alt} loading="lazy" />
                      ) : (
                        <div className="pc-art3">
                          <i className="a3-arc" />
                          <i className="a3-back" />
                          <span className="a3-doc">
                            <span className="a3-mark">
                              <i />
                              <i />
                              <i />
                              <i />
                            </span>
                            <span className="a3-lines">
                              <i />
                              <i />
                              <i />
                              <i />
                            </span>
                          </span>
                          <span className="a3-badge">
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
                              <path d="m5 12 4 4L19 6" />
                            </svg>
                          </span>
                          <i
                            className="a3-px"
                            style={{ left: "64%", top: "12%" }}
                          />
                          <i
                            className="a3-px"
                            style={{ left: "70.5%", top: "0%" }}
                          />
                          <i
                            className="a3-px"
                            style={{ left: "70.5%", top: "24%" }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pc-r">
                    {steps.length > 0 && (
                      <ul className="pc-steps">
                        {steps.map((step, sIdx) => {
                          const sNum = cleanText(step.step_number);
                          const sTitle = cleanText(step.step_title);
                          const sDesc = cleanText(step.step_description);
                          const wGet = cleanText(step.what_you_get);
                          const stepSvg = cleanText(step.step_icon_svg);

                          return (
                            <li key={sIdx} className="pc-step">
                              <span
                                className="pc-num"
                                style={{ background: bgTint, color }}
                              >
                                {sNum}
                              </span>
                              <div className="pc-tx">
                                {sTitle && <h4>{sTitle}</h4>}
                                {sDesc && <p>{sDesc}</p>}
                                {wGet && (
                                  <p className="pc-get">
                                    <i style={{ background: color }} />
                                    <span>
                                      <b>What you get:</b> {wGet}
                                    </span>
                                  </p>
                                )}
                              </div>
                              {stepSvg && (
                                <span className="pc-ic" style={{ color }}>
                                  {stepSvg.includes("<svg") ? (
                                    <span
                                      dangerouslySetInnerHTML={{
                                        __html: stepSvg,
                                      }}
                                    />
                                  ) : (
                                    <svg
                                      className="ic"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth={1.75}
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                      dangerouslySetInnerHTML={{
                                        __html: stepSvg,
                                      }}
                                    />
                                  )}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <button
                    className="pc-go"
                    type="button"
                    aria-label={`Show phase ${chip}: ${titleLine} ${titleHl}`}
                    onClick={() => pickPhase(i)}
                  />
                </article>
              );
            })}
          </div>
        </div>

        <div className="pc-nav">
          <button
            className="pc-arrow pc-prev"
            id="process-prev"
            type="button"
            aria-label="Previous phase"
            disabled={selectedPhase === 0}
            onClick={() => pickPhase(selectedPhase - 1)}
          >
            <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5m7 7-7-7 7-7" />
            </svg>
          </button>

          <div
            className="pc-dots"
            id="process-dots"
            role="group"
            aria-label="Choose process phase"
          >
            {phases.map((_, i) => (
              <button
                key={i}
                className={`pc-dot${i === selectedPhase ? " on" : ""}`}
                type="button"
                aria-label={`Phase ${String(i + 1).padStart(2, "0")}`}
                aria-pressed={i === selectedPhase}
                onClick={() => pickPhase(i)}
              />
            ))}
          </div>

          <button
            className="pc-arrow pc-next"
            id="process-next"
            type="button"
            aria-label="Next phase"
            disabled={selectedPhase >= phases.length - 1}
            onClick={() => pickPhase(selectedPhase + 1)}
          >
            <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14m-7-7 7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
