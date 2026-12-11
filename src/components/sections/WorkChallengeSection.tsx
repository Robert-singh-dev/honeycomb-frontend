import {
  cleanText,
  DynamicHeading,
  fieldOrDefault,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/work_challenge.css";

const DEFAULT_CHALLENGE_ITEMS = [
  {
    step_number: "01",
    color_theme: "pu",
    description:
      "Building recall for a property, and a town, that most travellers in the region had never heard of.",
  },
  {
    step_number: "02",
    color_theme: "am",
    description:
      "Holding temple-town heritage and modern family fun in one identity, without either drowning the other out.",
  },
  {
    step_number: "03",
    color_theme: "ol",
    description:
      "Speaking to day-trippers and weekend stayers without splitting the brand in two.",
  },
  {
    step_number: "04",
    color_theme: "pu",
    description:
      "Working as naturally in Malayalam as in English, for local families and visiting travellers alike.",
  },
];

export default function WorkChallengeSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "challenge");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = fieldOrDefault(data.eyebrow, "The Challenge");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = fieldOrDefault(data.heading_line_1, "Worth the Trip,");
  const headingLine2Accent = fieldOrDefault(
    data.heading_line_2_accent,
    "Hard to Find."
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);

  const rawItems = Array.isArray(data.challenge_items)
    ? (data.challenge_items as Array<Record<string, unknown>>)
    : [];
  const items = rawItems.length > 0 ? rawItems : DEFAULT_CHALLENGE_ITEMS;

  return (
    <>
      <section
        id={sectionId}
        className="csx-s csx-chal"
        style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
      >
        <div className="container wrap csx-row">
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

          <div className="csx-r">
            {items.length > 0 && (
              <ol className="csx-cs">
                {items.map((item, idx) => {
                  const stepNum = cleanText(item.step_number, "01");
                  const theme = cleanText(item.color_theme, "pu");
                  const desc = cleanText(item.description);
                  return (
                    <li key={idx} className={`csx-c ${theme}`}>
                      <span className="csx-n">{stepNum}</span>
                      <p dangerouslySetInnerHTML={{ __html: desc }} />
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </section>
      <div className="wrap" aria-hidden="true">
        <hr className="csx-hr" />
      </div>
    </>
  );
}
