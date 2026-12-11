"use client";

import { useState } from "react";
import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/branding_process.css";

const POS_CLASS: Record<string, string> = {
  "-2": "at-ll",
  "-1": "at-l",
  "0": "at-c",
  "1": "at-r",
  "2": "at-rr",
};

export default function BrandingProcessSection(data: BaseSectionData) {
  const [currentPhase, setCurrentPhase] = useState(0);

  const sectionId = sanitizeSectionId(data.section_id, "process");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const description = cleanText(data.description);
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const phases = Array.isArray(data.process_phases)
    ? (data.process_phases as Array<Record<string, unknown>>)
    : [];
  const totalPhases = phases.length;
  const maxIndex = Math.max(0, totalPhases - 1);

  function goToPhase(target: number) {
    const clamped = Math.max(0, Math.min(maxIndex, target));
    setCurrentPhase(clamped);
  }

  return (
    <section
      id={sectionId}
      className="pr"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        {eyebrow && (
          <p
            className="eyebrow a"
            style={eyebrowColor ? { color: eyebrowColor } : undefined}
          >
            {eyebrow}
          </p>
        )}
        <div className="pr-head">
          {heading && (
            <DynamicHeading tag={resolvedHeadingTag}
              className="h2"
              style={headingColor ? { color: headingColor } : undefined}
              dangerouslySetInnerHTML={{ __html: heading }}
            />
          )}

          <span className="pr-rule" aria-hidden="true" />

          {description && (
            <p
              className="lead"
              style={descriptionColor ? { color: descriptionColor } : undefined}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
        </div>
      </div>

      {totalPhases > 0 && (
        <div className="pr-stage">
          <div className="pr-deck" id="prDeck">
            {phases.map((phase, i) => {
              const idx1 = i + 1;
              const chip =
                cleanText(phase.phase_chip) ||
                `Phase ${String(idx1).padStart(2, "0")} / ${String(
                  totalPhases
                ).padStart(2, "0")}`;
              const title1 = cleanText(phase.phase_title_line_1);
              const title2 = cleanText(phase.phase_title_line_2);
              const summary = cleanText(phase.phase_summary);
              const img = resolveSectionImage(
                phase.phase_image,
                "",
                `${title1} ${title2}`.trim()
              );
              const stepName = cleanText(phase.process_step_name);
              const ourFocus = cleanText(phase.our_focus);
              const whatYou = cleanText(phase.what_you_get);

              const diff = i - currentPhase;
              const posClass =
                POS_CLASS[String(diff)] ?? (diff < -2 ? "at-ll" : "at-rr");
              const themeClass = `pp-${(i % 3) + 1}`;

              return (
                <article
                  key={i}
                  className={`pp ${themeClass} ${posClass}`}
                  aria-label={`Phase ${idx1} of ${totalPhases}: ${title1} ${title2}`}
                  data-phase={i}
                >
                  <div className="pp-in">
                    <div className="pp-tx">
                      <span className="pp-chip">{chip}</span>
                      <h3 className="pp-t">
                        <span>{title1}</span>
                        <em>{title2}</em>
                      </h3>
                      {summary && (
                        <p
                          className="pp-b"
                          dangerouslySetInnerHTML={{ __html: summary }}
                        />
                      )}
                    </div>
                    {img && (
                      <div className="pp-vis">
                        <div className="pp-img">
                          <img src={img.url} alt={img.alt} />
                        </div>
                        <span className="pp-sq" aria-hidden="true">
                          <i className="s1" />
                          <i className="s2" />
                          <i className="s3" />
                          <i className="s4" />
                        </span>
                      </div>
                    )}
                  </div>
                  <dl className="pp-row">
                    <div>
                      <dt>The process</dt>
                      <dd>{stepName}</dd>
                    </div>
                    <div>
                      <dt>Our focus</dt>
                      <dd>{ourFocus}</dd>
                    </div>
                    <div>
                      <dt>What you get</dt>
                      <dd dangerouslySetInnerHTML={{ __html: whatYou }} />
                    </div>
                  </dl>
                  <div className="pp-side" aria-hidden="true">
                    <span className="pp-chip">{chip}</span>
                    <p className="pp-t">
                      <span>{title1}</span>
                      <em>{title2}</em>
                    </p>
                    <p className="pp-d">{ourFocus}</p>
                    <span className="pp-blk">
                      <i className="b1" />
                      <i className="b2" />
                      <i className="b3" />
                      <i className="b4" />
                      <i className="b5" />
                      <i className="b6" />
                    </span>
                  </div>
                  <button
                    type="button"
                    className="pp-hit"
                    aria-label={`Show phase ${idx1}: ${title1} ${title2}`}
                    tabIndex={-1}
                    onClick={() => goToPhase(i)}
                  />
                </article>
              );
            })}
          </div>

          <button
            type="button"
            className="pr-nav pr-prev"
            id="prPrev"
            aria-label="Previous phase"
            disabled={currentPhase === 0}
            onClick={() => goToPhase(currentPhase - 1)}
          >
            <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5m6 6-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="pr-nav pr-next"
            id="prNext"
            aria-label="Next phase"
            disabled={currentPhase >= maxIndex}
            onClick={() => goToPhase(currentPhase + 1)}
          >
            <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
          <div className="pr-dots">
            {phases.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`pr-dot${i === currentPhase ? " on" : ""}`}
                aria-label={`Show phase ${i + 1}`}
                data-index={i}
                onClick={() => goToPhase(i)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
