import {
  cleanText,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/work_impact.css";

export default function WorkImpactSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id);
  const sectionBgColor = sanitizeCssColorOrValue(
    data.section_bg_color || "#F1E9F8"
  );
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = cleanText(data.heading_line_1);
  const headingLine2Accent = cleanText(data.heading_line_2_accent);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const description = cleanText(data.description);
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const metrics = Array.isArray(data.impact_metrics)
    ? (data.impact_metrics as Array<Record<string, unknown>>)
    : [];

  return (
    <section id={sectionId || undefined} className="csx-imp-s">
      <div className="container wrap">
        <div
          className="csx-imp"
          style={
            sectionBgColor ? { backgroundColor: sectionBgColor } : undefined
          }
        >
          <div className="csx-l">
            {eyebrow && (
              <p
                className="dch-eb"
                style={eyebrowColor ? { color: eyebrowColor } : undefined}
              >
                {eyebrow}
              </p>
            )}
            <DynamicHeading tag={resolvedHeadingTag}
              className="csx-h"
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

          <span className="csx-rule" aria-hidden="true" />

          {description && (
            <p
              className="csx-p csx-imp-p"
              style={
                descriptionColor ? { color: descriptionColor } : undefined
              }
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}

          {metrics.length > 0 && (
            <ul className="csx-sts">
              {metrics.map((metric, idx) => {
                const val = cleanText(metric.metric_value);
                const lbl = cleanText(metric.metric_label);
                const desc = cleanText(metric.metric_description);
                const type = cleanText(metric.metric_icon_type, "growth");
                const color = cleanText(metric.metric_icon_color, "am");

                return (
                  <li key={idx} className="csx-st">
                    <span className={`csx-st-ic ${color}`}>
                      {type === "leads" ? (
                        <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                          <circle cx={9} cy={8} r={3.2} />
                          <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
                          <circle cx={17} cy={9} r={2.6} />
                          <path d="M16 14.2c2.9.3 5 2.7 5 5.8" />
                        </svg>
                      ) : (
                        <svg
                          className="ic rise"
                          viewBox="5.6 5.6 16 16"
                          aria-hidden="true"
                        >
                          <path d="M7 17L17 7M8 7h9v9" />
                        </svg>
                      )}
                    </span>
                    {val && <b>{val}</b>}
                    {lbl && <span className="csx-st-l">{lbl}</span>}
                    {desc && <span className="csx-st-d">{desc}</span>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
