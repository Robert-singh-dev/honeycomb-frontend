import { parse } from "node-html-parser";
import type { SinglePostExtras } from "@/lib/honeycomb-hydrate";
import { normalizeHref } from "@/lib/site-config";

export interface ArticleTocItem {
  id: string;
  title: string;
  number: string;
}

function sanitizeSlugId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/&[a-z0-9#]+;/gi, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function stripNumericPrefixSpan(html: string): string {
  const frag = parse(html);
  for (const span of frag.querySelectorAll(".flog_details_sec_num")) {
    span.remove();
  }
  return frag.text.replace(/\s+/g, " ").trim();
}

export function processArticleHeadings(
  contentHtml: string,
  extras?: Pick<SinglePostExtras, "faqs" | "faqTitle" | "ctaTextHtml" | "ctaTitle">
): {
  processedContentHtml: string;
  toc: ArticleTocItem[];
} {
  const root = parse(contentHtml || "");
  const toc: ArticleTocItem[] = [];
  const usedIds = new Set<string>();
  let headingNumber = 0;

  // Demote/remove redundant empty H1 tags inside post content so each page has one hero H1
  for (const h1 of root.querySelectorAll("h1")) {
    const text = h1.text.replace(/\s+/g, " ").trim();
    if (!text) {
      h1.remove();
    } else {
      h1.tagName = "h2";
    }
  }

  // Rewrite internal honeycomb URLs to local routes
  for (const anchor of root.querySelectorAll("a[href]")) {
    const href = anchor.getAttribute("href");
    if (href) {
      anchor.setAttribute("href", normalizeHref(href));
    }
  }

  for (const h2 of root.querySelectorAll("h2")) {
    const innerHtml = h2.innerHTML;
    const headingText = stripNumericPrefixSpan(innerHtml);
    if (!headingText) {
      continue;
    }

    headingNumber += 1;
    const numStr = String(headingNumber).padStart(2, "0");

    const existingId = h2.getAttribute("id")?.trim();
    let baseId = sanitizeSlugId(existingId || headingText);
    if (!baseId) {
      baseId = `article-section-${headingNumber}`;
    }

    let finalId = baseId;
    let suffix = 2;
    while (usedIds.has(finalId)) {
      finalId = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(finalId);

    h2.setAttribute("id", finalId);

    const existingClasses = (h2.getAttribute("class") || "")
      .split(/\s+/)
      .filter(Boolean);
    if (!existingClasses.includes("flog_details_sec_heading")) {
      existingClasses.push("flog_details_sec_heading");
    }
    h2.setAttribute("class", existingClasses.join(" "));

    if (!innerHtml.toLowerCase().includes("flog_details_sec_num")) {
      h2.set_content(
        `<span class="flog_details_sec_num">${numStr}</span>${innerHtml}`
      );
    }

    toc.push({
      id: finalId,
      title: headingText,
      number: numStr,
    });
  }

  if (extras?.faqs && extras.faqs.length > 0) {
    toc.push({
      id: "flog_details_faqs",
      title: extras.faqTitle || "Frequently asked questions",
      number: String(toc.length + 1).padStart(2, "0"),
    });
  }

  if (extras?.ctaTextHtml?.trim()) {
    toc.push({
      id: "flog_details_cta",
      title: extras.ctaTitle || "Get help with our services",
      number: String(toc.length + 1).padStart(2, "0"),
    });
  }

  return {
    processedContentHtml: root.toString(),
    toc,
  };
}
