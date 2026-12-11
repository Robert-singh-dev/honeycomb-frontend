import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/creative_process.css";

export default function CreativeProcessSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "creative");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const featureImg = resolveSectionImage(
    data.feature_image,
    "/assets/images/6d8f173c19ac0c52b733246fb5858e79.webp",
    cleanText(
      data.feature_image_alt,
      "A sketchbook open on pencil wireframes and layout thumbnails, with pencils and an eraser on an oak desk"
    )
  );

  const eyebrow = cleanText(data.eyebrow, "Our Process");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingPrefix = cleanText(data.heading_prefix, "The Creative");
  const headingAccent = cleanText(data.heading_accent, "Process");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const introText = cleanText(data.intro_text);
  const introColor = sanitizeCssColorOrValue(data.intro_color);

  const steps = Array.isArray(data.process_steps)
    ? (data.process_steps as Array<Record<string, unknown>>)
    : [];

  return (
    <section
      id={sectionId}
      className="opx"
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
          <DynamicHeading tag={resolvedHeadingTag} className="opx-h">
            {headingPrefix && (
              <span style={headingColor ? { color: headingColor } : undefined}>
                {headingPrefix}
              </span>
            )}{" "}
            {headingAccent && (
              <span
                className="p"
                style={
                  headingAccentColor ? { color: headingAccentColor } : undefined
                }
              >
                {headingAccent}
              </span>
            )}
          </DynamicHeading>
          {introText && (
            <p
              className="opx-intro"
              style={introColor ? { color: introColor } : undefined}
            >
              {introText}
            </p>
          )}
        </div>

        {steps.length > 0 && (
          <ol
            className="opx-steps"
            style={{ "--n": steps.length } as React.CSSProperties}
          >
            {steps.map((step, idx) => {
              const num =
                cleanText(step.step_number) || String(idx + 1).padStart(2, "0");
              const theme = cleanText(step.step_theme, "pu");
              const title = cleanText(step.step_title);
              const desc = cleanText(step.step_description);
              const svg = cleanText(step.icon_svg);
              const isLast = idx === steps.length - 1;

              return (
                <li key={idx} className={`opx-s ${theme}`}>
                  <span className="opx-n">{num}</span>
                  <span className="opx-ic">
                    {svg ? (
                      <span dangerouslySetInnerHTML={{ __html: svg }} />
                    ) : (
                      <svg
                        className="ic"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <circle cx={12} cy={12} r={9} />
                        <path d="M8 12.5l2.7 2.7L16.5 9.5" />
                      </svg>
                    )}
                  </span>
                  <h3 className="opx-t">{title}</h3>
                  <p className="opx-d">{desc}</p>
                  <span className="opx-sq" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                  {!isLast && (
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
        )}
      </div>
    </section>
  );
}
