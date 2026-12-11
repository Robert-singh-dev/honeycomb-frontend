import {
  cleanText,
  resolveSectionImage,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/work_banner.css";

export default function WorkBannerSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "banner");
  const placeholderLabel = cleanText(
    data.placeholder_label,
    "[Project banner image]"
  );
  const altFallback = cleanText(data.banner_image_alt, "Project banner image");
  const img = resolveSectionImage(data.banner_image, "", altFallback);

  return (
    <div id={sectionId} className="container wrap">
      <div
        className="csx-ban"
        role="img"
        aria-label={img?.alt || altFallback}
      >
        {img ? (
          <img src={img.url} alt={img.alt} />
        ) : (
          <>
            <span className="csx-ban-g" aria-hidden="true" />
            <span className="csx-ban-q" aria-hidden="true">
              <i className="a" />
              <i className="b" />
              <i className="c" />
              <i className="d" />
            </span>
            <span className="csx-ban-l">{placeholderLabel}</span>
          </>
        )}
      </div>
    </div>
  );
}
