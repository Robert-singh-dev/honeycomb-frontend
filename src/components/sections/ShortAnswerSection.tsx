import {
  cleanText,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/short_answer.css";

export default function ShortAnswerSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "short-answer");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const statementText = cleanText(data.statement_text);
  const textColor = sanitizeCssColorOrValue(data.text_color);

  return (
    <section
      className="bi"
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="wrap container bi-in">
        {eyebrow && (
          <p
            className="eyebrow"
            style={eyebrowColor ? { color: eyebrowColor } : undefined}
          >
            {eyebrow}
          </p>
        )}
        {statementText && (
          <p
            className="bi-t"
            style={textColor ? { color: textColor } : undefined}
            dangerouslySetInnerHTML={{ __html: statementText }}
          />
        )}
      </div>
    </section>
  );
}
