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
import "@/styles/flexible/branding_services.css";

export default function BrandingServicesSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "services");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const description = cleanText(data.description);
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const servicesList = Array.isArray(data.services_list)
    ? (data.services_list as Array<Record<string, unknown>>)
    : [];
  const totalFormatted = String(
    servicesList.length > 0 ? servicesList.length : 5
  ).padStart(2, "0");

  return (
    <section
      id={sectionId}
      className="sec"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap bsv">
        <div className="bsv-side">
          {eyebrow && (
            <p
              className="eyebrow o"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          {heading && (
            <DynamicHeading tag={resolvedHeadingTag}
              className="h2"
              style={headingColor ? { color: headingColor } : undefined}
              dangerouslySetInnerHTML={{ __html: heading }}
            />
          )}
          {description && (
            <p
              className="lead"
              style={descriptionColor ? { color: descriptionColor } : undefined}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
          <span className="bsv-sq" aria-hidden="true">
            <i className="a" />
            <i className="b" />
            <i className="c" />
            <i className="d" />
          </span>
        </div>

        {servicesList.length > 0 && (
          <div className="svs">
            {servicesList.map((item, i) => {
              const idx1 = i + 1;
              const num =
                cleanText(item.service_number) || String(idx1).padStart(2, "0");
              const title = cleanText(item.service_title);
              const sub = cleanText(item.service_subtitle);
              const desc = cleanText(item.service_description);
              const cta = cleanText(item.cta_text);
              const rawLink = resolveSectionLink(item.cta_link);
              const validUrl =
                rawLink && rawLink.url !== "#" ? rawLink.url : "";
              const hasLink = Boolean(validUrl);
              const img = resolveSectionImage(item.service_image, "", title);
              const dotCount = idx1 === 2 ? 3 : 2;

              const inner = (
                <>
                  <div className="svc-tx">
                    <span className="svc-n">
                      {num} <i>/ {totalFormatted}</i>
                    </span>
                    {title && <h3 className="svc-t">{title}</h3>}
                    {sub && <p className="svc-sub">{sub}</p>}
                    {desc && (
                      <p
                        className="svc-d"
                        dangerouslySetInnerHTML={{ __html: desc }}
                      />
                    )}
                    {hasLink && cta && (
                      <span className="svc-cta">
                        {cta}
                        <svg
                          className="ic"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </span>
                    )}
                    <span className="svc-px" aria-hidden="true">
                      {Array.from({ length: dotCount }).map((_, di) => (
                        <i key={di} />
                      ))}
                    </span>
                  </div>

                  {img && (
                    <div className="svc-vis">
                      <img src={img.url} alt={img.alt} />
                      <span className="svc-tab" aria-hidden="true" />
                    </div>
                  )}
                </>
              );

              if (hasLink && rawLink) {
                return (
                  <SmartLink
                    key={idx1}
                    id={`sv-${idx1}`}
                    className={`svc svc-${idx1}`}
                    href={validUrl}
                    target={rawLink.target}
                  >
                    {inner}
                  </SmartLink>
                );
              }

              return (
                <div
                  key={idx1}
                  id={`sv-${idx1}`}
                  className={`svc svc-${idx1}`}
                  style={{ cursor: "default" }}
                >
                  {inner}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
