import {
  cleanText,
  resolveSectionImage,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/process_hero_banner.css";

export default function ProcessHeroBannerSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "top");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow, "Our Process");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const titlePrefix = cleanText(data.title_prefix, "Our");
  const titleAccent = cleanText(data.title_accent, "Processes.");
  const titleAccentColor = sanitizeCssColorOrValue(data.title_accent_color);
  const subheading = cleanText(data.subheading);
  const subheadingColor = sanitizeCssColorOrValue(data.subheading_color);

  const bannerImg = resolveSectionImage(
    data.banner_image,
    "/assets/images/997fb4fb4ad4b14b8f289541031fb30f.webp",
    cleanText(
      data.banner_image_alt,
      "Creative sketchbook and design process notes"
    )
  );

  return (
    <section
      id={sectionId}
      className="oph"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <span className="oph-bl" aria-hidden="true">
        <i className="a" />
        <i className="b" />
      </span>

      <div className="oph-in">
        {eyebrow && (
          <p
            className="dch-eb pop"
            style={eyebrowColor ? { color: eyebrowColor } : undefined}
          >
            {eyebrow}
          </p>
        )}

        <h1 className="oph-h1 pop" style={{ animationDelay: ".08s" }}>
          {titlePrefix}{" "}
          {titleAccent && (
            <span
              className="p"
              style={titleAccentColor ? { color: titleAccentColor } : undefined}
            >
              {titleAccent}
            </span>
          )}
        </h1>

        {subheading && (
          <p
            className="oph-s pop"
            style={{
              animationDelay: ".2s",
              ...(subheadingColor ? { color: subheadingColor } : {}),
            }}
          >
            {subheading}
          </p>
        )}
      </div>

      <div className="oph-comp" aria-hidden="true">
        <i className="oph-or" />
        <i className="oph-pr" />
        <i className="oph-ci" />
        <i
          className="oq or"
          style={{ left: "34.1%", top: "7.8%", width: "8.0%", animationDelay: "0.0s" }}
        />
        <i
          className="oq gh"
          style={{ left: "25.8%", top: "21.9%", width: "7.6%", animationDelay: "0.5s" }}
        />
        <i
          className="oq ol"
          style={{ left: "32.2%", top: "76.6%", width: "5.4%", animationDelay: "1.0s" }}
        />
        <i
          className="oq lv"
          style={{ left: "28.7%", top: "84.9%", width: "3.4%", animationDelay: "1.5s" }}
        />
        {bannerImg && (
          <img className="oph-pic" src={bannerImg.url} alt={bannerImg.alt} />
        )}
      </div>
    </section>
  );
}
