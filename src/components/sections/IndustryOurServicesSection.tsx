"use client";

import { useState } from "react";
import {
  cleanText,
  fieldOrDefault,
  resolveSectionImage,
  resolveSectionLink,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/industry_our_services.css";

const FALLBACK_SVGS = [
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"></path><path d="M3 12l9 4.5 9-4.5"></path><path d="M3 16.5l9 4.5 9-4.5"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"></rect><path d="M8 20h8M12 16v4"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5c2.8-1 5.8-1 9 1 3.2-2 6.2-2 9-1V19c-2.8-1-5.8-1-9 1-3.2-2-6.2-2-9-1V5.5z"></path><path d="M12 6.5V20"></path><path d="M15 9.5h3.5M15 12.5h3.5M15 15.5h3.5"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7-3-3z"></path><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><path d="M2 2l7.586 7.586"></path><circle cx="11" cy="11" r="2"></circle></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6z"></path><path d="M14 3v6h6"></path><path d="M8 17v-3M12 17v-5M16 17v-2"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"></circle><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"></path><circle cx="17" cy="9" r="2.6"></circle><path d="M16 14.2c2.9.3 5 2.7 5 5.8"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M3 8.5h18"></path><path d="M6 6.3h.01M8.5 6.3h.01"></path><path d="M10 12.5l-2.5 2.5 2.5 2.5M14 12.5l2.5 2.5-2.5 2.5"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="13" height="10" rx="1.5"></rect><path d="M3 7h13"></path><path d="M13 12l7.5 3-3.2 1.2L16 19.5 13 12z"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18"></path><path d="M5 17v-3M9 17v-6M13 17V9M17 17V5"></path><path d="M4 11l5-4 4 2 7-6"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="13" height="12" rx="2"></rect><path d="M15.5 10.5l6-3.5v10l-6-3.5"></path></svg>',
];

export default function IndustryOurServicesSection(data: BaseSectionData) {
  const [hasInteracted, setHasInteracted] = useState(false);

  const sectionId = sanitizeSectionId(data.section_id, "services");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = fieldOrDefault(data.eyebrow, "Our Services");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = fieldOrDefault(
    data.heading_line_1,
    "What we do for IT and"
  );
  const headingLine2Accent = fieldOrDefault(
    data.heading_line_2_accent,
    "technology companies"
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const leadText = fieldOrDefault(
    data.lead_text,
    "Most technology businesses don’t need everything at once. Here’s what we do most often for IT, SaaS and tech companies."
  );
  const leadColor = sanitizeCssColorOrValue(data.lead_color);

  const servicesList = Array.isArray(data.services_list)
    ? (data.services_list as Array<Record<string, unknown>>)
    : [];

  return (
    <section
      id={sectionId}
      className="sec itm-sec"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        <div className="row align-items-center">
          <div className="col-lg-7">
            {eyebrow && (
              <p
                className="eyebrow"
                style={eyebrowColor ? { color: eyebrowColor } : undefined}
              >
                {eyebrow}
              </p>
            )}
            <DynamicHeading tag={resolvedHeadingTag}
              className="h2 dsv-h text-ert"
              style={headingColor ? { color: headingColor } : undefined}
            >
              {headingLine1 && <span className="l">{headingLine1}</span>}{" "}
              {headingLine2Accent && (
                <span
                  className="l p"
                  style={
                    headingAccentColor
                      ? { color: headingAccentColor }
                      : undefined
                  }
                >
                  {headingLine2Accent}
                </span>
              )}
            </DynamicHeading>
          </div>

          {leadText && (
            <div className="col-lg-5 dsv-rule">
              <p
                className="lead dsv-lead"
                style={leadColor ? { color: leadColor } : undefined}
                dangerouslySetInnerHTML={{ __html: leadText }}
              />
            </div>
          )}
        </div>
      </div>

      {servicesList.length > 0 && (
        <ul className="itm-grid">
          {servicesList.map((item, i) => {
            const title = cleanText(item.service_title);
            const desc = cleanText(item.service_description);
            const srText = cleanText(item.screen_reader_text, "Go to Service");
            const color = cleanText(item.accent_color, "#5C489C");
            const theme = cleanText(item.square_theme, "lv");
            const isInitialFeatured =
              Boolean(item.is_featured) ||
              (i === 0 && item.is_featured === undefined);
            const isFeat = !hasInteracted && isInitialFeatured;
            const iconImg = resolveSectionImage(item.service_icon, "", "");
            const link = resolveSectionLink(item.service_link);
            const validUrl = link && link.url !== "#" ? link.url : "";
            const cardClass = isFeat ? "itm-c f" : "itm-c";

            const inner = (
              <>
                <span className="itm-top">
                  <span className="itm-ic">
                    {iconImg ? (
                      <img
                        src={iconImg.url}
                        alt=""
                        className="ic"
                        style={{
                          width: "100%",
                          height: "auto",
                          aspectRatio: "1",
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <span
                        dangerouslySetInnerHTML={{
                          __html: FALLBACK_SVGS[i] ?? FALLBACK_SVGS[0],
                        }}
                      />
                    )}
                  </span>
                </span>
                {title && <h3 className="itm-t">{title}</h3>}
                {desc && (
                  <p
                    className="itm-d"
                    dangerouslySetInnerHTML={{ __html: desc }}
                  />
                )}
                {validUrl && <span className="vh">{srText}</span>}
                <span className={`itm-sq ${theme}`} aria-hidden="true">
                  <i />
                  <i />
                </span>
              </>
            );

            return (
              <li key={i} onMouseEnter={() => setHasInteracted(true)}>
                {validUrl && link ? (
                  <SmartLink
                    className={cardClass}
                    href={validUrl}
                    target={link.target}
                    style={{ "--ic": color, cursor: "pointer" } as React.CSSProperties}
                  >
                    {inner}
                  </SmartLink>
                ) : (
                  <div
                    className={cardClass}
                    style={{ "--ic": color, cursor: "default" } as React.CSSProperties}
                  >
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
