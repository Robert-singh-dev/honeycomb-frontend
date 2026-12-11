import {
  cleanText,
  resolveSectionImage,
  resolveSectionLink,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/clients.css";

export default function ClientsSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "clients");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const cardBgColor = sanitizeCssColorOrValue(data.card_bg_color);
  const cardBorderColor = sanitizeCssColorOrValue(data.card_border_color);

  const heading = cleanText(data.heading, "Clients We’ve Worked With");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);

  const clientsList = Array.isArray(data.clients_list)
    ? (data.clients_list as Array<Record<string, unknown>>)
    : [];

  const shape1 = sanitizeCssColorOrValue(data.shape_1_color);
  const shape2 = sanitizeCssColorOrValue(data.shape_2_color);
  const shape3 = sanitizeCssColorOrValue(data.shape_3_color);

  return (
    <section
      id={sectionId}
      className="abc"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        <div
          className="abc-card"
          style={{
            ...(cardBgColor ? { backgroundColor: cardBgColor } : {}),
            ...(cardBorderColor ? { borderColor: cardBorderColor } : {}),
          }}
        >
          <DynamicHeading tag={resolvedHeadingTag}
            className="dch-eb abc-h"
            style={headingColor ? { color: headingColor } : undefined}
          >
            {heading}
          </DynamicHeading>

          {clientsList.length > 0 && (
            <ul className="abc-grid">
              {clientsList.map((client, idx) => {
                const name = cleanText(client.client_name);
                const logo = resolveSectionImage(client.client_logo, "", name);
                const link = resolveSectionLink(client.client_url);
                const displayName =
                  name.includes("[") || name.includes("logo")
                    ? name
                    : `[${name} logo]`;

                const logoSpan = (
                  <span className="abc-lg">
                    {logo ? (
                      <img
                        src={logo.url}
                        alt={logo.alt}
                        className="abc-logo-img"
                        style={{
                          maxHeight: 38,
                          maxWidth: 130,
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <>
                        <svg
                          className="ic"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <rect x={3} y={4} width={18} height={16} rx={2.5} />
                          <circle cx={15.5} cy={9} r={1.8} />
                          <path d="M3.5 17.5l5-5.5 4 4 2.5-2.5 5.5 5.5" />
                        </svg>
                        <span>{displayName}</span>
                      </>
                    )}
                  </span>
                );

                return (
                  <li key={idx}>
                    {link ? (
                      <SmartLink
                        href={link.url}
                        target="_blank"
                        className="abc-lg-link"
                      >
                        {logoSpan}
                      </SmartLink>
                    ) : (
                      logoSpan
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <i
            className="abc-b1"
            aria-hidden="true"
            style={shape1 ? { backgroundColor: shape1 } : undefined}
          />
          <i
            className="abc-b2"
            aria-hidden="true"
            style={shape2 ? { backgroundColor: shape2 } : undefined}
          />
          <i
            className="abc-b3"
            aria-hidden="true"
            style={shape3 ? { backgroundColor: shape3 } : undefined}
          />
        </div>
      </div>
    </section>
  );
}
