"use client";

import { useState } from "react";
import {
  cleanText,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/faqs.css";

/**
 * Wrap plain-text / inline-HTML FAQ answers in paragraph tags matching WordPress wpautop.
 */
function formatFaqAnswerHtml(answer: string): string {
  const trimmed = answer.trim();
  if (!trimmed) return "";
  if (/<(?:p|div|ul|ol|h[1-6]|blockquote|table)\b/i.test(trimmed)) {
    return trimmed;
  }
  return trimmed
    .split(/\r?\n\s*\r?\n/)
    .map((para) => `<p>${para.trim().replace(/\r?\n/g, "<br />")}</p>`)
    .join("");
}

export default function FaqsSection(data: BaseSectionData) {
  const [selectedFaq, setSelectedFaq] = useState<number>(0);

  const sectionId = sanitizeSectionId(data.section_id, "faqs");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const description = cleanText(data.description);
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const faqItems = Array.isArray(data.faq_items)
    ? (data.faq_items as Array<Record<string, unknown>>)
    : [];

  return (
    <section
      className="sec faq-sec"
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="wrap container faq">
        <div className="faq-l">
          {eyebrow && (
            <p
              className="eyebrow"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          {heading && (
            <DynamicHeading tag={resolvedHeadingTag}
              className="bl-h"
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
        </div>

        {faqItems.length > 0 && (
          <div className="faq-r" id="faq-list">
            {faqItems.map((item, idx) => {
              const question = cleanText(item.question);
              const answer = cleanText(item.answer);
              const isOpen = idx === selectedFaq;

              return (
                <article key={idx} className={`qa${isOpen ? " on" : ""}`}>
                  <h3>
                    <button
                      className="qa-b"
                      type="button"
                      data-faq-toggle={idx}
                      aria-expanded={isOpen}
                      onClick={() =>
                        setSelectedFaq((prev) => (prev === idx ? -1 : idx))
                      }
                    >
                      <span>{question}</span>
                      <span className="qa-pl">
                        <svg
                          className="ic"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  <div className="qa-a">
                    <div
                      dangerouslySetInnerHTML={{
                        __html: formatFaqAnswerHtml(answer),
                      }}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
