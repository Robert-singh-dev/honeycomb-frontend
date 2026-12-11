import {
  cleanText,
  resolveSectionImage,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/subservices_banner.css";

const FLOATING_SQUARES: Array<{
  cls: string;
  left: string;
  top: string;
  width: string;
  aspectRatio?: number;
  delay: string;
}> = [
  { cls: "cq lav", left: "15.3%", top: "4.5%", width: "5.7%", aspectRatio: 1, delay: "0.00s" },
  { cls: "cq lav2", left: "20.5%", top: "11.8%", width: "7.3%", aspectRatio: 1, delay: "0.35s" },
  { cls: "cq gh", left: "7.8%", top: "22.7%", width: "10.3%", aspectRatio: 1, delay: "0.70s" },
  { cls: "cq org", left: "69.2%", top: "7.1%", width: "17.0%", aspectRatio: 0.83, delay: "1.05s" },
  { cls: "cq amg", left: "84.6%", top: "1.3%", width: "9.7%", aspectRatio: 0.97, delay: "1.40s" },
  { cls: "cq olv", left: "90.8%", top: "20.7%", width: "6.6%", aspectRatio: 1, delay: "1.75s" },
  { cls: "cq gh", left: "84.6%", top: "33.6%", width: "9.5%", aspectRatio: 1, delay: "2.10s" },
  { cls: "cq lav3", left: "75.4%", top: "39.0%", width: "10.8%", aspectRatio: 1.07, delay: "2.45s" },
  { cls: "cq org s", left: "18.6%", top: "71.1%", width: "5.1%", aspectRatio: 1, delay: "2.80s" },
  { cls: "cq ppr", left: "23.8%", top: "72.3%", width: "2.4%", aspectRatio: 0.7, delay: "3.15s" },
  { cls: "cq olv2", left: "10.1%", top: "79.8%", width: "8.4%", aspectRatio: 1.03, delay: "3.50s" },
  { cls: "cq gh", left: "1.4%", top: "87.4%", width: "9.5%", aspectRatio: 1, delay: "3.85s" },
];

export default function SubservicesBannerSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "top");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const titleLine1 = cleanText(data.title_line_1);
  const titleLine2 = cleanText(data.title_line_2);
  const titleHighlight = cleanText(data.title_highlight);
  const highlightColor = sanitizeCssColorOrValue(data.highlight_color);
  const description = cleanText(data.description);
  const primaryBtnText = cleanText(data.primary_button_text);
  const primaryBtnUrl = cleanText(data.primary_button_url);
  const secondaryBtnText = cleanText(data.secondary_button_text);
  const secondaryBtnUrl = cleanText(data.secondary_button_url);

  const bannerImg = resolveSectionImage(
    data.banner_image,
    "/assets/images/b7509b9623ebabb13dc04704be7f6370.webp",
    "Creative Design notebook on desk"
  );

  return (
    <section
      id={sectionId}
      className="cdh"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <span className="cdh-grid" aria-hidden="true" />
      <span className="cdh-bl" aria-hidden="true">
        <i className="a" />
        <i className="b" />
        <i className="c" />
        <i className="d" />
        <i className="e" />
      </span>

      <div className="cdh-in">
        <div className="cdh-main">
          {eyebrow && (
            <p
              className="eyebrow pop"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}

          <h1 className="cdh-h1">
            {titleLine1 && (
              <span
                className="l pop"
                style={{ animationDelay: ".05s" }}
                dangerouslySetInnerHTML={{ __html: titleLine1 }}
              />
            )}{" "}
            {titleLine2 && (
              <span
                className="l pop"
                style={{ animationDelay: ".12s" }}
                dangerouslySetInnerHTML={{ __html: titleLine2 }}
              />
            )}{" "}
            {titleHighlight && (
              <span
                className="l p pop"
                style={{
                  animationDelay: ".19s",
                  ...(highlightColor ? { color: highlightColor } : {}),
                }}
                dangerouslySetInnerHTML={{ __html: titleHighlight }}
              />
            )}
          </h1>

          <span className="cdh-div" aria-hidden="true" />

          {description && (
            <h2 className="cdh-h2 pop" style={{ animationDelay: ".28s" }}>
              {description}
            </h2>
          )}

          {(primaryBtnText || secondaryBtnText) && (
            <div className="cdh-ctas pop" style={{ animationDelay: ".34s" }}>
              {primaryBtnText && (
                <SmartLink className="btn" href={primaryBtnUrl || "#"}>
                  {primaryBtnText}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                </SmartLink>
              )}
              {secondaryBtnText && (
                <SmartLink
                  className="btn btn-ghost"
                  href={secondaryBtnUrl || "#"}
                >
                  {secondaryBtnText}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </SmartLink>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="cdh-comp" aria-hidden="true">
        <i className="cdh-blk" />
        {FLOATING_SQUARES.map((sq, idx) => (
          <i
            key={idx}
            className={sq.cls}
            style={{
              left: sq.left,
              top: sq.top,
              width: sq.width,
              aspectRatio: sq.aspectRatio,
              animationDelay: sq.delay,
            }}
          />
        ))}
        {bannerImg && (
          <img className="cdh-pic" src={bannerImg.url} alt={bannerImg.alt} />
        )}
      </div>
    </section>
  );
}
