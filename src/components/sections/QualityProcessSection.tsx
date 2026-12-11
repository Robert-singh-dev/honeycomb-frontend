import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/quality_process.css";

const DEFAULT_STEPS = [
  {
    step_number: "01",
    step_theme: "pu",
    step_title: "Copy",
    step_description:
      "Proof-check at 2 levels. Final to be seen by Servicing. Follow the style guide. Check for spelling, grammar, meaning, style, tense, active or passive voice, first, second, or third person, use of simpler words, use of better words using Thesaurus, flow of copy, bridge words, continuity, beginning, middle and end, etc.",
  },
  {
    step_number: "02",
    step_theme: "am",
    step_title: "Brand Guidelines Check",
    step_description: "Logo, Layout, Template, Colors, Tone of Voice, etc.",
  },
  {
    step_number: "03",
    step_theme: "ol",
    step_title: "Art/Design Check",
    step_description:
      "Sizes, print-readiness, reproduction, margins, Typeface and Font, Placements, color (RGBA, CMYK, Pantone, etc.), tech adherence and conformity, etc.",
  },
];

const FALLBACK_STEP_SVGS = [
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6z"></path><path d="M14 3v6h6"></path><path d="M8 13h8M8 17h5"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17z"></path><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M9 7h7M9 10.5h4"></path></svg>',
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="9" cy="9.5" r="2"></circle><path d="M21 16.5l-5.5-5.5L5 20"></path></svg>',
];

export default function QualityProcessSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "quality");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const featureImg = resolveSectionImage(
    data.feature_image,
    "/assets/images/bef82f000a6116c20f5890fc40beae75.webp",
    cleanText(
      data.feature_image_alt,
      "A layout proof with crop marks and colour bars beside a review checklist"
    )
  );

  const eyebrow = cleanText(data.eyebrow, "Our Process");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingPrefix = cleanText(data.heading_prefix, "The Quality Check");
  const headingAccent = cleanText(data.heading_accent, "Process");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const introText = cleanText(
    data.intro_text,
    "This is followed for all the important layouts, artworks, videos, content, copy, website, etc. that leave the office for the client’s office."
  );
  const introColor = sanitizeCssColorOrValue(data.intro_color);

  const rawSteps = Array.isArray(data.process_steps)
    ? (data.process_steps as Array<Record<string, unknown>>)
    : [];
  const steps = rawSteps.length > 0 ? rawSteps : DEFAULT_STEPS;

  return (
    <section
      id={sectionId}
      className="opx"
      aria-labelledby={`${sectionId}-h`}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap opx-in">
        <div className="opx-art">
          <span className="opx-blk" aria-hidden="true" />
          <div className="opx-ph">
            {featureImg && <img src={featureImg.url} alt={featureImg.alt} />}
          </div>
          <i className="opx-q a" aria-hidden="true" />
          <i className="opx-q b" aria-hidden="true" />
        </div>

        <div className="opx-head">
          {eyebrow && (
            <p
              className="dch-eb"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          {(headingPrefix || headingAccent) && (
            <DynamicHeading tag={resolvedHeadingTag}
              id={`${sectionId}-h`}
              className="opx-h"
              style={headingColor ? { color: headingColor } : undefined}
            >
              {headingPrefix}{" "}
              {headingAccent && (
                <span
                  className="p"
                  style={
                    headingAccentColor
                      ? { color: headingAccentColor }
                      : undefined
                  }
                >
                  {headingAccent}
                </span>
              )}
            </DynamicHeading>
          )}
          {introText && (
            <p
              className="opx-intro"
              style={introColor ? { color: introColor } : undefined}
              dangerouslySetInnerHTML={{ __html: introText }}
            />
          )}
        </div>

        <ol
          className="opx-steps"
          style={{ "--n": steps.length } as React.CSSProperties}
        >
          {steps.map((rawStep, i) => {
            const step = rawStep as Record<string, unknown>;
            const stepNum =
              cleanText(step.step_number) || String(i + 1).padStart(2, "0");
            const stepTheme =
              cleanText(step.step_theme) ||
              (i === 0 ? "pu" : i === 1 ? "am" : "ol");
            const stepTitle = cleanText(step.step_title);
            const stepDesc = cleanText(step.step_description);
            const stepIcon = resolveSectionImage(step.step_icon, "", stepTitle);

            return (
              <li key={i} className={`opx-s ${stepTheme}`}>
                <span className="opx-n">{stepNum}</span>
                <span className="opx-ic">
                  {stepIcon ? (
                    <img
                      src={stepIcon.url}
                      alt={stepTitle}
                      className="ic"
                      style={{
                        width: 24,
                        height: 24,
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <span
                      dangerouslySetInnerHTML={{
                        __html:
                          FALLBACK_STEP_SVGS[i] ?? FALLBACK_STEP_SVGS[0],
                      }}
                    />
                  )}
                </span>
                {stepTitle && <h3 className="opx-t">{stepTitle}</h3>}
                {stepDesc && (
                  <p
                    className="opx-d"
                    dangerouslySetInnerHTML={{ __html: stepDesc }}
                  />
                )}
                <span className="opx-sq" aria-hidden="true">
                  <i />
                  <i />
                </span>
                {i < steps.length - 1 && (
                  <span className="opx-ar" aria-hidden="true">
                    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
