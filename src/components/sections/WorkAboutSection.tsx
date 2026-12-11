import {
  fieldOrDefault,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/work_about.css";

export default function WorkAboutSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "about");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = fieldOrDefault(data.eyebrow, "About");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const content = fieldOrDefault(
    data.content,
    "Anamala Homestays is a family getaway in Thiruvilwamala, a hilly temple town on the banks of the Bharathapuzha in Kerala’s Thrissur district. It pairs the region’s cultural heritage with easy family comforts: a swimming pool, a children’s park, a toy train, indoor games and vegetarian family dining. Guests come for a day out or stay the weekend."
  );
  const contentColor = sanitizeCssColorOrValue(data.content_color);

  return (
    <>
      <section
        id={sectionId}
        className="csx-s csx-about"
        style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
      >
        <div className="container wrap">
          {eyebrow && (
            <p
              className="dch-eb"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          {content && (
            <p
              className="csx-p"
              style={contentColor ? { color: contentColor } : undefined}
              dangerouslySetInnerHTML={{ __html: content }}
            />
          )}
        </div>
      </section>
      <div className="wrap" aria-hidden="true">
        <hr className="csx-hr" />
      </div>
    </>
  );
}
