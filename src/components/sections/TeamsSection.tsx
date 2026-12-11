import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/teams.css";

export default function TeamsSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "team");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const cardBgColor = sanitizeCssColorOrValue(data.card_bg_color);
  const cardBorderColor = sanitizeCssColorOrValue(data.card_border_color);

  const heading = cleanText(
    data.heading,
    "The People Behind the Creativity"
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const subheading = cleanText(data.subheading);
  const subheadingColor = sanitizeCssColorOrValue(data.subheading_color);

  const groupPhoto = resolveSectionImage(
    data.group_photo,
    "",
    "Team group photo"
  );
  const teamMembers = Array.isArray(data.team_members)
    ? (data.team_members as Array<Record<string, unknown>>)
    : [];

  const accent1 = sanitizeCssColorOrValue(data.accent_color_1);
  const accent2 = sanitizeCssColorOrValue(data.accent_color_2);
  const accent3 = sanitizeCssColorOrValue(data.accent_color_3);

  return (
    <section
      id={sectionId}
      className="abt"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        <div
          className="abt-card"
          style={{
            ...(cardBgColor ? { backgroundColor: cardBgColor } : {}),
            ...(cardBorderColor ? { borderColor: cardBorderColor } : {}),
          }}
        >
          <div className="abt-top">
            <div className="abt-txt">
              <span className="abv-mk" aria-hidden="true" />
              <DynamicHeading tag={resolvedHeadingTag}
                className="abt-h"
                style={headingColor ? { color: headingColor } : undefined}
              >
                {heading}
              </DynamicHeading>
              {subheading && (
                <p
                  className="abt-s"
                  style={subheadingColor ? { color: subheadingColor } : undefined}
                >
                  {subheading}
                </p>
              )}
            </div>
            <div className="abt-art">
              <i className="og" aria-hidden="true" />
              <div className="f">
                {groupPhoto ? (
                  <img
                    src={groupPhoto.url}
                    alt={groupPhoto.alt}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                ) : (
                  <div
                    className="abph"
                    role="img"
                    aria-label="Team group photo"
                  >
                    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                      <rect x={3} y={4} width={18} height={16} rx={2.5} />
                      <circle cx={15.5} cy={9} r={1.8} />
                      <path d="M3.5 17.5l5-5.5 4 4 2.5-2.5 5.5 5.5" />
                    </svg>
                    <span>[Team group photo]</span>
                  </div>
                )}
              </div>
              <i className="pu" aria-hidden="true" />
            </div>
          </div>

          {teamMembers.length > 0 && (
            <ul className="abt-g">
              {teamMembers.map((member, idx) => {
                const mName = cleanText(member.member_name);
                const mRole = cleanText(member.member_role);
                const mImg = resolveSectionImage(
                  member.member_image,
                  "",
                  `Portrait: ${mName}`
                );

                return (
                  <li key={idx} className="abt-m">
                    <div className="abt-fr">
                      {mImg ? (
                        <img
                          src={mImg.url}
                          alt={mImg.alt}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                          }}
                        />
                      ) : (
                        <div
                          className="abph"
                          role="img"
                          aria-label={`Portrait: ${mName}`}
                        >
                          <svg
                            className="ic"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <circle cx={12} cy={8.4} r={3.6} />
                            <path d="M4.6 20c.8-3.8 3.8-6 7.4-6s6.6 2.2 7.4 6" />
                          </svg>
                          <span>[Portrait: {mName}]</span>
                        </div>
                      )}
                    </div>
                    <h3 className="abt-n">{mName}</h3>
                    <p className="abt-r">{mRole}</p>
                  </li>
                );
              })}
            </ul>
          )}

          <i
            className="abt-q1"
            aria-hidden="true"
            style={accent1 ? { backgroundColor: accent1 } : undefined}
          />
          <i
            className="abt-q2"
            aria-hidden="true"
            style={accent2 ? { backgroundColor: accent2 } : undefined}
          />
          <i
            className="abt-q3"
            aria-hidden="true"
            style={accent3 ? { backgroundColor: accent3 } : undefined}
          />
        </div>
      </div>
    </section>
  );
}
