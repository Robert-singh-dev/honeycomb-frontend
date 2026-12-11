import {
  cleanText,
  nl2brHtml,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/the_challenges.css";

const DEFAULT_ANSWER_ITEMS = [
  {
    icon_type: "svg",
    icon_svg:
      '<path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8 9h8M8 12h5" />',
    icon_bg_color: "#E9E4F5",
    icon_color: "#5C489C",
    item_text:
      'We’re a <strong class="soft">Marketing Communication Agency</strong> that listens first. Understand your business. And delivers insight-based work that brings measurable results.',
  },
  {
    icon_type: "svg",
    icon_svg:
      '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />',
    icon_bg_color: "#F1EFE3",
    icon_color: "#878232",
    item_text:
      "We’re <strong>AI-driven.</strong> To keep pace with the evolving market. Making us more agile, quicker and sharper.",
  },
  {
    icon_type: "svg",
    icon_svg:
      '<path d="M12 3 20 7v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7l8-4Z" /><path d="m8.5 12 2.2 2.2 4.8-4.8" />',
    icon_bg_color: "#FBE6C3",
    icon_color: "#E65125",
    item_text:
      'But underlying all these processes, we are <b class="big">HUMAN-LED.</b>',
  },
];

export default function TheChallengesSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "intro");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);

  const challengeEyebrow = cleanText(data.challenge_eyebrow, "The Challenge");
  const challengeHeading = cleanText(
    data.challenge_heading,
    "Your Marcom is inconsistent. Not insight-based."
  );
  const resolvedChallengeHeadingTag = safeHeadingTag(data.challenge_heading_tag, "h2");
  const challengeSubtitle = cleanText(
    data.challenge_subtitle,
    "And your business needs are not met."
  );

  const illustration = resolveSectionImage(
    data.illustration_image,
    "/assets/images/thinking-man.webp",
    "Thoughtful man resting his chin on his hand"
  );

  const answerEyebrow = cleanText(data.answer_eyebrow, "The Answer");
  const answerHeadingLead = cleanText(
    data.answer_heading_lead,
    "Sounds familiar?"
  );
  const answerHeading = cleanText(data.answer_heading, "If yes, then");
  let answerHighlight = cleanText(data.answer_heading_highlight, "Honeycomb");
  let answerSuffix = cleanText(data.answer_heading_suffix, " is the answer.");

  if (answerHighlight === "Honeycomb is the answer.") {
    answerHighlight = "Honeycomb";
    answerSuffix = " is the answer.";
  } else if (
    answerHighlight.toLowerCase().includes("honeycomb") &&
    answerHighlight !== "Honeycomb"
  ) {
    answerSuffix =
      " " + answerHighlight.replace(/honeycomb/gi, "").trim();
    answerHighlight = "Honeycomb";
  }

  const resolvedAnswerHeadingTag = safeHeadingTag(data.answer_heading_tag, "h2");

  const challengeEyebrowColor = sanitizeCssColorOrValue(
    data.challenge_eyebrow_color
  );
  const challengeHeadingColor = sanitizeCssColorOrValue(
    data.challenge_heading_color
  );
  const answerHeadingColor = sanitizeCssColorOrValue(data.answer_heading_color);
  const answerHighlightColor = sanitizeCssColorOrValue(
    data.answer_heading_highlight_color
  );

  const rawItems = Array.isArray(data.answer_items) ? data.answer_items : [];
  const answerItems =
    rawItems.length > 0
      ? (rawItems as Array<Record<string, unknown>>)
      : DEFAULT_ANSWER_ITEMS;

  return (
    <section
      className="intro"
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="iq-deco" aria-hidden="true">
        <i className="d3" />
        <i className="d2" />
      </div>
      <div className="wrap container iq">
        <div className="iq-a">
          {challengeEyebrow && (
            <p
              className="eyebrow"
              style={
                challengeEyebrowColor
                  ? { color: challengeEyebrowColor }
                  : undefined
              }
            >
              {challengeEyebrow}
            </p>
          )}
          {challengeHeading && (
            <DynamicHeading tag={resolvedChallengeHeadingTag}
              className="iq-h"
              style={
                challengeHeadingColor
                  ? { color: challengeHeadingColor }
                  : undefined
              }
              dangerouslySetInnerHTML={{
                __html: nl2brHtml(challengeHeading),
              }}
            />
          )}
          {challengeSubtitle && <p className="iq-sub">{challengeSubtitle}</p>}
        </div>

        <div className="iq-comp">
          <i className="ib-lav" />
          <i className="ib-org" />
          <i className="ib-org2" />
          <i className="ib-lav3" />
          <i className="ib-sqA" />
          <i className="ib-sqB" />
          {illustration && (
            <img
              className="iq-man"
              src={illustration.url}
              alt={illustration.alt}
              loading="lazy"
            />
          )}
        </div>

        <div className="iq-b">
          {answerEyebrow && <p className="eyebrow">{answerEyebrow}</p>}
          <DynamicHeading tag={resolvedAnswerHeadingTag}
            className="iq-h"
            style={
              answerHeadingColor ? { color: answerHeadingColor } : undefined
            }
          >
            {answerHeadingLead && (
              <>
                <span className="l">{answerHeadingLead}</span>{" "}
              </>
            )}
            {answerHeading ? `${answerHeading} ` : ""}
            {answerHighlight && (
              <>
                <span
                  className="hl"
                  style={
                    answerHighlightColor
                      ? { color: answerHighlightColor }
                      : undefined
                  }
                >
                  {answerHighlight}
                </span>
                {answerSuffix && !/^[,.;:!?]/.test(answerSuffix) ? " " : ""}
              </>
            )}
            {answerSuffix}
          </DynamicHeading>

          {answerItems.length > 0 && (
            <ul className="iq-list">
              {answerItems.map((rawItem, idx) => {
                const item = rawItem as Record<string, unknown>;
                const iconType = cleanText(item.icon_type, "svg");
                const iconSvg = cleanText(item.icon_svg);
                const iconImage = resolveSectionImage(item.icon_image);
                const iconBg = sanitizeCssColorOrValue(item.icon_bg_color);
                const iconColor = sanitizeCssColorOrValue(item.icon_color);
                const itemText = cleanText(item.item_text);

                return (
                  <li key={idx}>
                    <span
                      className="iq-ic"
                      style={{
                        ...(iconBg ? { background: iconBg } : {}),
                        ...(iconColor ? { color: iconColor } : {}),
                      }}
                    >
                      {iconType === "image" && iconImage ? (
                        <img
                          className="ic"
                          src={iconImage.url}
                          alt={iconImage.alt}
                        />
                      ) : iconSvg.includes("<svg") ? (
                        <span dangerouslySetInnerHTML={{ __html: iconSvg }} />
                      ) : (
                        <svg
                          className="ic"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{ __html: iconSvg }}
                        />
                      )}
                    </span>
                    {itemText && (
                      <p dangerouslySetInnerHTML={{ __html: itemText }} />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
