"use client";

import { useState } from "react";
import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeGradient,
  sanitizeHexColor,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/challenges.css";

interface NormalizedChallengeItem {
  challengeText: string;
  solutionText: string;
  solutionHighlight: string;
  image: ReturnType<typeof resolveSectionImage>;
}

export default function ChallengesSection(data: BaseSectionData) {
  const [activeIndex, setActiveIndex] = useState(0);

  const eyebrow = cleanText(data.eyebrow);
  const heading = cleanText(data.heading);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const description = cleanText(data.description);
  const solutionLabel = cleanText(data.solution_label);

  const rawItems = Array.isArray(data.challenge_items)
    ? (data.challenge_items as Array<Record<string, unknown>>)
    : [];

  const challengeItems: NormalizedChallengeItem[] = rawItems
    .map((item) => {
      const challengeText = cleanText(item.challenge_text);
      if (!challengeText) return null;
      return {
        challengeText,
        solutionText: cleanText(item.solution_text),
        solutionHighlight: cleanText(item.solution_highlight),
        image: resolveSectionImage(item.challenge_image, "", ""),
      };
    })
    .filter((i): i is NormalizedChallengeItem => i !== null);

  const hasContent = Boolean(
    eyebrow || heading || description.replace(/<[^>]*>/g, "").trim() || challengeItems.length > 0
  );
  if (!hasContent) {
    return null;
  }

  const sectionBgColor = sanitizeHexColor(data.section_background_color);
  const eyebrowColor = sanitizeHexColor(data.eyebrow_color);
  const headingColor = sanitizeHexColor(data.heading_color);
  const descriptionColor = sanitizeHexColor(data.description_color);
  const challengeTextColor = sanitizeHexColor(data.challenge_text_color);
  const challengeNumberColor = sanitizeHexColor(data.challenge_number_color);
  const challengeRowBorderColor = sanitizeHexColor(
    data.challenge_row_border_color
  );
  const challengeActiveTextColor = sanitizeHexColor(
    data.challenge_active_text_color
  );
  const challengeActiveBgColor = sanitizeHexColor(
    data.challenge_active_background_color
  );
  const challengeArrowColor = sanitizeHexColor(data.challenge_arrow_color);

  const artSq1Color = sanitizeHexColor(data.art_square_1_color);
  const artSq2Color = sanitizeHexColor(data.art_square_2_color);
  const artSqLavColor = sanitizeHexColor(data.art_square_lavender_color);
  const artSqLightColor = sanitizeHexColor(data.art_square_light_color);
  const artSq3Color = sanitizeHexColor(data.art_square_3_color);
  const solCardBgColor = sanitizeHexColor(data.solution_card_background_color);
  const solTabColor = sanitizeHexColor(data.solution_tab_color);
  const solFilColor = sanitizeHexColor(data.solution_fil_color);
  const solBodyColor = sanitizeHexColor(data.solution_body_color);
  const solDecoColor = sanitizeHexColor(data.solution_decorative_square_color);
  const solLabelColor = sanitizeHexColor(data.solution_label_color);
  const solTextColor = sanitizeHexColor(data.solution_text_color);
  const solHighlightColor = sanitizeHexColor(data.solution_highlight_color);
  const solCounterColor = sanitizeHexColor(data.solution_counter_color);

  const sectionBgGrad = sanitizeGradient(data.section_background_gradient);
  const headingGrad = sanitizeGradient(data.heading_gradient);
  const descGrad = sanitizeGradient(data.description_gradient);
  const challengeActiveBgGrad = sanitizeGradient(
    data.challenge_active_background_gradient
  );
  const solCardBgGrad = sanitizeGradient(
    data.solution_card_background_gradient
  );
  const solTextGrad = sanitizeGradient(data.solution_text_gradient);
  const solHighlightGrad = sanitizeGradient(data.solution_highlight_gradient);

  const sectionId = sanitizeSectionId(
    data.spacing_group?.section_id || data.section_id,
    "challenge"
  );

  const scopedRules: string[] = [];
  if (challengeTextColor) {
    scopedRules.push(
      `#${sectionId} .dch-row:not(.on) .dch-q { color: ${challengeTextColor}; }`
    );
  }
  if (challengeNumberColor) {
    scopedRules.push(
      `#${sectionId} .dch-n { color: ${challengeNumberColor}; }`
    );
  }
  if (challengeRowBorderColor) {
    scopedRules.push(
      `#${sectionId} .dch-list, #${sectionId} .dch-list li { border-color: ${challengeRowBorderColor}; }`
    );
  }
  if (challengeActiveTextColor) {
    scopedRules.push(
      `#${sectionId} .dch-row.on, #${sectionId} .dch-row.on .dch-q, #${sectionId} .dch-row.on .dch-n { color: ${challengeActiveTextColor}; }`
    );
  }
  if (challengeActiveBgGrad) {
    scopedRules.push(
      `#${sectionId} .dch-row.on { background-image: ${challengeActiveBgGrad}; }`
    );
  } else if (challengeActiveBgColor) {
    scopedRules.push(
      `#${sectionId} .dch-row.on { background-color: ${challengeActiveBgColor}; }`
    );
  }
  if (challengeArrowColor) {
    scopedRules.push(`#${sectionId} .dch-go { color: ${challengeArrowColor}; }`);
  }
  if (solTextGrad) {
    scopedRules.push(
      `#${sectionId} .dch-sol { background-image: ${solTextGrad}; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent; }`
    );
  } else if (solTextColor) {
    scopedRules.push(`#${sectionId} .dch-sol { color: ${solTextColor}; }`);
  }
  if (solHighlightGrad) {
    scopedRules.push(
      `#${sectionId} .dch-sol em { background-image: ${solHighlightGrad}; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent; display: inline-block; }`
    );
  } else if (solHighlightColor) {
    scopedRules.push(
      `#${sectionId} .dch-sol em { color: ${solHighlightColor}; }`
    );
  }

  let totalSolutions = challengeItems.filter(
    (item) => Boolean(item.solutionText || item.solutionHighlight)
  ).length;
  if (totalSolutions === 0) {
    totalSolutions = challengeItems.length;
  }

  const firstValidSolIdx = challengeItems.findIndex(
    (item) => Boolean(item.solutionText || item.solutionHighlight)
  );
  const effectiveSolIdx =
    challengeItems[activeIndex]?.solutionText ||
    challengeItems[activeIndex]?.solutionHighlight
      ? activeIndex
      : firstValidSolIdx >= 0
        ? firstValidSolIdx
        : 0;

  return (
    <>
      {scopedRules.length > 0 && (
        <style>{scopedRules.join("\n")}</style>
      )}
      <section
        id={sectionId}
        className="sec dch"
        style={
          sectionBgGrad
            ? { backgroundImage: sectionBgGrad }
            : sectionBgColor
              ? { backgroundColor: sectionBgColor }
              : undefined
        }
      >
        <div className="container wrap dch-in">
          <div className="dch-l">
            {eyebrow && (
              <p
                className="eyebrow"
                style={eyebrowColor ? { color: eyebrowColor } : undefined}
              >
                {eyebrow}
              </p>
            )}
            {heading && (
              <DynamicHeading tag={resolvedHeadingTag}
                className="dch-h"
                style={
                  headingGrad
                    ? {
                        backgroundImage: headingGrad,
                        WebkitBackgroundClip: "text",
                        backgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        color: "transparent",
                        display: "inline-block",
                      }
                    : headingColor
                      ? { color: headingColor }
                      : undefined
                }
              >
                {heading}
              </DynamicHeading>
            )}
            {description && (
              <div
                className="dch-sub"
                style={
                  descGrad
                    ? {
                        backgroundImage: descGrad,
                        WebkitBackgroundClip: "text",
                        backgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        color: "transparent",
                        display: "inline-block",
                      }
                    : descriptionColor
                      ? { color: descriptionColor }
                      : undefined
                }
                dangerouslySetInnerHTML={{ __html: description }}
              />
            )}

            {challengeItems.length > 0 && (
              <ol className="dch-list">
                {challengeItems.map((item, idx) => (
                  <li key={idx}>
                    <button
                      type="button"
                      className={`dch-row${idx === activeIndex ? " on" : ""}`}
                      data-index={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                    >
                      <span className="dch-n">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div
                        className="dch-q"
                        dangerouslySetInnerHTML={{ __html: item.challengeText }}
                      />
                      {item.image && (
                        <img
                          src={item.image.url}
                          alt={item.image.alt}
                          className="dch-thumb"
                        />
                      )}
                      <svg
                        className="ic dch-go"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="dch-art">
            <i
              className="dch-sq b1"
              aria-hidden="true"
              style={artSq1Color ? { background: artSq1Color } : undefined}
            />
            <i
              className="dch-sq b2"
              aria-hidden="true"
              style={artSq2Color ? { background: artSq2Color } : undefined}
            />
            <i
              className="dch-sq lv"
              aria-hidden="true"
              style={artSqLavColor ? { background: artSqLavColor } : undefined}
            />
            <i
              className="dch-sq l2"
              aria-hidden="true"
              style={
                artSqLightColor ? { background: artSqLightColor } : undefined
              }
            />
            <i
              className="dch-sq b3"
              aria-hidden="true"
              style={artSq3Color ? { background: artSq3Color } : undefined}
            />

            <div
              className="dch-card"
              aria-live="polite"
              style={
                solCardBgGrad
                  ? { backgroundImage: solCardBgGrad }
                  : solCardBgColor
                    ? { backgroundColor: solCardBgColor }
                    : undefined
              }
            >
              <span
                className="dch-tab"
                aria-hidden="true"
                style={solTabColor ? { background: solTabColor } : undefined}
              />
              <span
                className="dch-fil"
                aria-hidden="true"
                style={solFilColor ? { background: solFilColor } : undefined}
              />
              <span
                className="dch-body"
                aria-hidden="true"
                style={solBodyColor ? { background: solBodyColor } : undefined}
              />
              <i
                className="dch-sq ll"
                aria-hidden="true"
                style={solDecoColor ? { background: solDecoColor } : undefined}
              />

              <div className="dch-c">
                {solutionLabel && (
                  <p
                    className="dch-eb inv"
                    style={solLabelColor ? { color: solLabelColor } : undefined}
                  >
                    {solutionLabel}
                  </p>
                )}

                {challengeItems.length > 0 && (
                  <>
                    <div className="dch-sols">
                      {challengeItems.map((item, idx) => (
                        <div
                          key={idx}
                          className={`dch-sol${idx === effectiveSolIdx ? " on" : ""}`}
                          data-sol={idx}
                        >
                          {item.solutionText && (
                            <span
                              dangerouslySetInnerHTML={{
                                __html: item.solutionText,
                              }}
                            />
                          )}{" "}
                          {item.solutionHighlight && (
                            <em>{item.solutionHighlight}</em>
                          )}
                        </div>
                      ))}
                    </div>

                    {totalSolutions > 0 && (
                      <div className="dch-ft">
                        <span
                          className="dch-ct"
                          id="dch-counter"
                          style={
                            solCounterColor
                              ? { color: solCounterColor }
                              : undefined
                          }
                        >
                          {String(activeIndex + 1).padStart(2, "0")}{" "}
                          <i>/ {String(totalSolutions).padStart(2, "0")}</i>
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
