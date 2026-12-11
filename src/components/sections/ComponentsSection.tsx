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
import "@/styles/flexible/components.css";

export default function ComponentsSection(data: BaseSectionData) {
  const [activeIdx, setActiveIdx] = useState(0);

  const sectionId = sanitizeSectionId(data.section_id, "components");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow, "Five Components");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = cleanText(data.heading_line_1, "What Goes Into");
  const headingLine2 = cleanText(data.heading_line_2, "Building Your Brand");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingHighlightColor = sanitizeCssColorOrValue(
    data.heading_highlight_color
  );
  const leadText = cleanText(
    data.lead_text,
    "Hover or tap a component to see what goes into it."
  );
  const leadTextColor = sanitizeCssColorOrValue(data.lead_text_color);

  const componentsList = Array.isArray(data.components_list)
    ? (data.components_list as Array<Record<string, unknown>>)
    : [];

  return (
    <section
      id={sectionId}
      className="dsv"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        <div className="dsv-head">
          <div>
            {eyebrow && (
              <p
                className="eyebrow"
                style={eyebrowColor ? { color: eyebrowColor } : undefined}
              >
                {eyebrow}
              </p>
            )}
            <DynamicHeading tag={resolvedHeadingTag} className="h2 dsv-h">
              {headingLine1 && (
                <span
                  className="l"
                  style={headingColor ? { color: headingColor } : undefined}
                >
                  {headingLine1}
                </span>
              )}{" "}
              {headingLine2 && (
                <span
                  className="l p"
                  style={
                    headingHighlightColor
                      ? { color: headingHighlightColor }
                      : undefined
                  }
                >
                  {headingLine2}
                </span>
              )}
            </DynamicHeading>
          </div>

          <span className="dsv-rule" aria-hidden="true" />

          {leadText && (
            <p
              className="lead dsv-lead"
              style={leadTextColor ? { color: leadTextColor } : undefined}
            >
              {leadText}
            </p>
          )}
        </div>

        {componentsList.length > 0 && (
          <div className="dsv-body">
            <ul className="dsv-list">
              {componentsList.map((comp, idx) => {
                const name = cleanText(comp.component_name);
                const iconColor = cleanText(comp.icon_color, "#5C489C");
                const iconSvg = cleanText(comp.icon_svg);
                const isOn = idx === activeIdx;

                return (
                  <li key={idx}>
                    <button
                      type="button"
                      className={`dsv-btn${isOn ? " on" : ""}`}
                      data-index={idx}
                      aria-controls="dsv-panel"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onFocus={() => setActiveIdx(idx)}
                      onClick={() => setActiveIdx(idx)}
                    >
                      <span className="dsv-ic" style={{ color: iconColor }}>
                        {iconSvg ? (
                          <span
                            dangerouslySetInnerHTML={{ __html: iconSvg }}
                          />
                        ) : (
                          <svg
                            className="ic"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <circle cx={11} cy={11} r={6.5} />
                            <path d="M16 16l4.5 4.5" />
                          </svg>
                        )}
                      </span>
                      <span className="dsv-nm">{name}</span>
                      <svg
                        className="ic dsv-go"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ul>

            <span className="dsv-div" aria-hidden="true" />

            <div id="dsv-panel" className="dsv-txt" aria-live="polite">
              {componentsList.map((comp, idx) => {
                const name = cleanText(comp.component_name);
                const desc = cleanText(comp.component_description);
                const highlight = cleanText(comp.highlight_text);
                const isOn = idx === activeIdx;

                return (
                  <div
                    key={idx}
                    className={`dsv-item${isOn ? " on" : ""}`}
                    data-item={idx}
                  >
                    <span className="dsv-chip">{name}</span>
                    <p className="dsv-st">
                      {desc} {highlight && <em>{highlight}</em>}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="dsv-art">
              <div className="dsv-ph">
                {componentsList.map((comp, idx) => {
                  const name = cleanText(comp.component_name);
                  const altText = cleanText(comp.image_alt, name);
                  const img = resolveSectionImage(
                    comp.component_image,
                    "",
                    altText
                  );
                  const isOn = idx === activeIdx;
                  if (!img) return null;

                  return (
                    <img
                      key={idx}
                      className={`dsv-img${isOn ? " on" : ""}`}
                      data-img={idx}
                      src={img.url}
                      alt={img.alt}
                    />
                  );
                })}
                <i className="dsv-sq q1" aria-hidden="true" />
                <i className="dsv-sq q2" aria-hidden="true" />
                <i className="dsv-sq q3" aria-hidden="true" />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
