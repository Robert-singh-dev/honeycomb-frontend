import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/visionaries.css";

function PortraitPlaceholder({ label }: { label: string }) {
  return (
    <div className="abph" role="img" aria-label={label}>
      <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx={12} cy={8.4} r={3.6} />
        <path d="M4.6 20c.8-3.8 3.8-6 7.4-6s6.6 2.2 7.4 6" />
      </svg>
      <span>[{label}]</span>
    </div>
  );
}

export default function VisionariesSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "visionaries");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const heading = cleanText(
    data.heading,
    "Meet the Visionaries Behind Honeycomb"
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const introText = cleanText(data.intro_text);
  const introColor = sanitizeCssColorOrValue(data.intro_color);

  const featuredLeaders = Array.isArray(data.featured_leaders)
    ? (data.featured_leaders as Array<Record<string, unknown>>)
    : [];
  const directorsList = Array.isArray(data.directors_list)
    ? (data.directors_list as Array<Record<string, unknown>>)
    : [];

  return (
    <section
      id={sectionId}
      className="abv"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        <div className="abv-hd">
          <span className="abv-mk" aria-hidden="true" />
          <DynamicHeading tag={resolvedHeadingTag}
            className="abv-h"
            style={headingColor ? { color: headingColor } : undefined}
          >
            {heading}
          </DynamicHeading>
          {introText && (
            <p
              className="abv-in"
              style={introColor ? { color: introColor } : undefined}
            >
              {introText}
            </p>
          )}
        </div>

        {featuredLeaders.map((leader, idx) => {
          const name = cleanText(leader.leader_name);
          const role = cleanText(leader.leader_role);
          const bio = cleanText(leader.leader_bio);
          const alignment =
            cleanText(leader.layout_alignment) ||
            (idx % 2 === 0 ? "left" : "right");
          const isLeft = alignment === "left";
          const variant = isLeft ? "v1" : "v2";
          const alignClass = isLeft ? "l" : "r";
          const img = resolveSectionImage(
            leader.leader_image,
            "",
            `Portrait: ${name}`
          );

          const picEl = (
            <div className={`abv-pic ${variant}`}>
              <i className="bk" aria-hidden="true" />
              <div className="abv-fr">
                {img ? (
                  <img
                    src={img.url}
                    alt={img.alt}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                ) : (
                  <PortraitPlaceholder label={`Portrait: ${name}`} />
                )}
              </div>
              <i className="sq a" aria-hidden="true" />
              <i className="sq b" aria-hidden="true" />
              <i className="sq c" aria-hidden="true" />
            </div>
          );

          const textEl = (
            <div className="abv-txt">
              <h3 className="abv-nm">{name}</h3>
              <p className="abv-rl">{role}</p>
              {bio && (
                <div
                  className="abv-bio"
                  dangerouslySetInnerHTML={{ __html: bio }}
                />
              )}
            </div>
          );

          return (
            <article key={idx} className={`abv-f ${alignClass}`}>
              {isLeft ? (
                <>
                  {picEl}
                  {textEl}
                </>
              ) : (
                <>
                  {textEl}
                  {picEl}
                </>
              )}
            </article>
          );
        })}

        {directorsList.length > 0 && (
          <ul className="abv-d">
            {directorsList.map((director, k) => {
              const dName = cleanText(director.director_name);
              const dRole = cleanText(director.director_role);
              const dImg = resolveSectionImage(
                director.director_image,
                "",
                `Portrait: ${dName}`
              );
              const cardClass = `c${(k % 3) + 1}`;

              return (
                <li key={k} className={`abv-c ${cardClass}`}>
                  <div className="abv-cf">
                    <i className="bk" aria-hidden="true" />
                    <div className="abv-fr">
                      {dImg ? (
                        <img
                          src={dImg.url}
                          alt={dImg.alt}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                          }}
                        />
                      ) : (
                        <PortraitPlaceholder label={`Portrait: ${dName}`} />
                      )}
                    </div>
                  </div>
                  <h3 className="abv-cn">{dName}</h3>
                  <p className="abv-cr">{dRole}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
