import {
  cleanText,
  resolveSectionImage,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/two_column_image_and_content.css";

export default function TwoColumnImageAndContentSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "story");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const img = resolveSectionImage(data.image, "", "About page photo");
  const paragraph1 = cleanText(data.paragraph_1);
  const highlightQuote = cleanText(data.highlight_quote);
  const quoteColor = sanitizeCssColorOrValue(data.quote_color);
  const paragraph2 = cleanText(data.paragraph_2);
  const textColor = sanitizeCssColorOrValue(data.text_color);

  return (
    <section
      id={sectionId}
      className="abs"
      aria-label="Our story"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap abs-in">
        <div className="abs-art">
          <i className="pn" aria-hidden="true" />
          <div className="f">
            {img ? (
              <img
                src={img.url}
                alt={img.alt}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div
                className="abph"
                role="img"
                aria-label="About page photo (image to be supplied)"
              >
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x={3} y={4} width={18} height={16} rx={2.5} />
                  <circle cx={15.5} cy={9} r={1.8} />
                  <path d="M3.5 17.5l5-5.5 4 4 2.5-2.5 5.5 5.5" />
                </svg>
                <span>[About page photo]</span>
              </div>
            )}
          </div>
          <i className="og" aria-hidden="true" />
          <i className="sq" aria-hidden="true" />
        </div>

        <div className="abs-txt">
          {paragraph1 && (
            <p
              style={textColor ? { color: textColor } : undefined}
              dangerouslySetInnerHTML={{ __html: paragraph1 }}
            />
          )}
          {highlightQuote && (
            <p
              className="abs-q"
              aria-hidden="true"
              style={quoteColor ? { color: quoteColor } : undefined}
              dangerouslySetInnerHTML={{ __html: highlightQuote }}
            />
          )}
          {paragraph2 && (
            <p
              style={textColor ? { color: textColor } : undefined}
              dangerouslySetInnerHTML={{ __html: paragraph2 }}
            />
          )}
        </div>
      </div>
    </section>
  );
}
