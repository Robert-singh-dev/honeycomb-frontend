import { cacheLife, cacheTag } from "next/cache";
import { parse, type HTMLElement } from "node-html-parser";
import {
  HONEYCOMB_ORIGIN,
  normalizeHref,
  resolveWpAssetUrl,
} from "@/lib/site-config";
import type { PageSection } from "@/types/sections";

const ENABLE_CACHE_ENV = process.env.WORDPRESS_ENABLE_CACHE?.trim().replace(
  /^["']|["']$/g,
  ""
);
const SHOULD_USE_CACHE =
  ENABLE_CACHE_ENV === "true" ||
  (process.env.NODE_ENV === "production" && ENABLE_CACHE_ENV !== "false");

const UNEXPOSED_SECTION_LAYOUTS = new Set([
  "graphic_works",
  "brand_work",
  "video_work",
  "web_work",
  "portfolio",
]);

export interface GraphicWorkLeftCard {
  url: string;
  target?: string;
  imageUrl: string;
  imageAlt: string;
  tag: string;
  title: string;
  description: string;
}

export interface GraphicWorkGalleryItem {
  url: string;
  alt: string;
  columnSpan?: number;
}

export interface GraphicWorkRow {
  columns: number;
  items: GraphicWorkGalleryItem[];
}

export interface GraphicWorksHydrated {
  leftCards: GraphicWorkLeftCard[];
  galleryRows: GraphicWorkRow[];
}

export interface BrandWorkCard {
  url: string;
  target?: string;
  imageUrl: string;
  imageAlt: string;
  squareColor: "ylw" | "prp";
  tagColor: "ylw" | "prp";
  tag: string;
  title: string;
  description: string;
}

export interface BrandWorkHydrated {
  cards: BrandWorkCard[];
}

export interface VideoWorkItem {
  videoUrl: string;
  thumbUrl: string;
  alt: string;
  title: string;
  isMp4: boolean;
}

export interface VideoWorkHydrated {
  items: VideoWorkItem[];
}

export interface WebWorkImage {
  url: string;
  alt: string;
  styleAttr: string;
}

export interface WebWorkHydrated {
  heading: string;
  descriptionHtml: string;
  images: WebWorkImage[];
}

export interface PortfolioFilterButton {
  slug: string;
  lines: string[];
}

export interface PortfolioStandardCard {
  kind: "standard" | "gallery-image" | "gallery-doc" | "gallery-video" | "web";
  id: string;
  projectId: string;
  svc: string;
  name: string;
  order: number;
  href: string;
  target?: string;
  imageUrl: string;
  imageAlt: string;
  colorOne: string;
  colorTwo: string;
  labelStyle: "lv" | "am";
  label: string;
  title: string;
  description: string;
  galleryImagesJson?: string;
  documentUrl?: string;
  documentType?: string;
  documentTitle?: string;
  videoUrl?: string;
  videoTitle?: string;
}

export interface PortfolioSeoCard {
  kind: "seo";
  id: string;
  projectId: string;
  svc: string;
  name: string;
  order: number;
  themeClass: "pu" | "am";
  accentColor: string;
  topHtml: string;
  bottomHtml: string;
}

export interface PortfolioMoodboardFigure {
  projectId: string;
  svc: string;
  name: string;
  styleAttr: string;
  imageUrl: string;
  imageAlt: string;
}

export interface PortfolioHydrated {
  initialView: string;
  showSearch: boolean;
  showFilters: boolean;
  filterButtons: PortfolioFilterButton[];
  totalCount: number;
  mainCards: Array<PortfolioStandardCard | PortfolioSeoCard>;
  graphicMoodboard: PortfolioMoodboardFigure[];
  galleryLabel: string;
  galleryItems: PortfolioStandardCard[];
  webItems: PortfolioStandardCard[];
}

export interface SinglePostExtras {
  leadHtml: string;
  summaryTitle: string;
  summaryHtml: string;
  faqTitle: string;
  faqs: Array<{ question: string; answerHtml: string }>;
  ctaTitle: string;
  ctaTextHtml: string;
  ctaButtonText: string;
  ctaButtonUrl: string;
}

async function fetchHtmlRaw(urlPath: string): Promise<string | null> {
  const base =
    process.env.WORDPRESS_API_URL?.trim().replace(/\/+$/, "") ||
    HONEYCOMB_ORIGIN;
  const cleanPath = urlPath.startsWith("/") ? urlPath : `/${urlPath}`;
  try {
    const response = await fetch(`${base}${cleanPath}`, {
      headers: { Accept: "text/html" },
      cache: SHOULD_USE_CACHE ? undefined : "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      return null;
    }
    return await response.text();
  } catch {
    return null;
  }
}

async function fetchHtmlCached(urlPath: string): Promise<string | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("wordpress", `html-${urlPath}`);
  return fetchHtmlRaw(urlPath);
}

async function fetchPageHtml(urlPath: string): Promise<string | null> {
  return SHOULD_USE_CACHE ? fetchHtmlCached(urlPath) : fetchHtmlRaw(urlPath);
}

function getBestImgSrc(img: HTMLElement | null): string {
  if (!img) return "";
  const raw =
    img.getAttribute("src") ||
    img.getAttribute("data-src") ||
    "";
  return resolveWpAssetUrl(raw);
}

function parseGraphicWorksSection(sec: HTMLElement): GraphicWorksHydrated {
  const leftCards: GraphicWorkLeftCard[] = [];
  for (const cardEl of sec.querySelectorAll(".boo_port_hc_left")) {
    const href = cardEl.tagName.toLowerCase() === "a" ? cardEl.getAttribute("href") || "" : "";
    const target = cardEl.tagName.toLowerCase() === "a" ? cardEl.getAttribute("target") || undefined : undefined;
    const imgEl = cardEl.querySelector(".boo_port_hc_top img");
    leftCards.push({
      url: href ? normalizeHref(href) : "",
      target,
      imageUrl: getBestImgSrc(imgEl),
      imageAlt: imgEl?.getAttribute("alt") || "",
      tag: cardEl.querySelector(".boo_port_hc_tag")?.text.trim() || "",
      title: cardEl.querySelector(".boo_port_hc_title")?.text.trim() || "",
      description: cardEl.querySelector(".boo_port_hc_desc")?.text.trim() || "",
    });
  }

  const galleryRows: GraphicWorkRow[] = [];
  for (const rowEl of sec.querySelectorAll(".boo_port_hc_right .boo_port_hc_row")) {
    const style = rowEl.getAttribute("style") || "";
    const colsMatch = style.match(/--boo-row-columns:\s*(\d+)/i);
    const columns = colsMatch ? Number.parseInt(colsMatch[1], 10) : 2;
    const items: GraphicWorkGalleryItem[] = [];
    for (const frameEl of rowEl.querySelectorAll(".boo_port_hc_frame")) {
      const fullHref = frameEl.getAttribute("href") || "";
      const imgEl = frameEl.querySelector("img");
      items.push({
        url: resolveWpAssetUrl(fullHref) || getBestImgSrc(imgEl),
        alt: imgEl?.getAttribute("alt") || frameEl.getAttribute("aria-label") || "Gallery image",
      });
    }
    if (items.length > 0) {
      galleryRows.push({ columns, items });
    }
  }

  return { leftCards, galleryRows };
}

function parseBrandWorkSection(sec: HTMLElement): BrandWorkHydrated {
  const cards: BrandWorkCard[] = [];
  for (const cardEl of sec.querySelectorAll(".bds_hc_card")) {
    const href = cardEl.tagName.toLowerCase() === "a" ? cardEl.getAttribute("href") || "" : "";
    const target = cardEl.tagName.toLowerCase() === "a" ? cardEl.getAttribute("target") || undefined : undefined;
    const imgEl = cardEl.querySelector(".bds_hc_img");
    const sqEl = cardEl.querySelector(".bds_hc_sq");
    const tagEl = cardEl.querySelector(".bds_hc_tag");

    cards.push({
      url: href ? normalizeHref(href) : "",
      target,
      imageUrl: getBestImgSrc(imgEl),
      imageAlt: imgEl?.getAttribute("alt") || "",
      squareColor: sqEl?.classList.contains("bds_hc_sq_prp") ? "prp" : "ylw",
      tagColor: tagEl?.classList.contains("bds_hc_tag_ylw") ? "ylw" : "prp",
      tag: tagEl?.text.trim() || "",
      title: cardEl.querySelector(".bds_hc_title")?.text.trim() || "",
      description: cardEl.querySelector(".bds_hc_desc")?.text.trim() || "",
    });
  }
  return { cards };
}

function parseVideoWorkSection(sec: HTMLElement): VideoWorkHydrated {
  const items: VideoWorkItem[] = [];
  for (const cardEl of sec.querySelectorAll(".ym_gallery_card")) {
    const videoUrl = cardEl.getAttribute("href") || "";
    const imgEl = cardEl.querySelector(".ym_gallery_thumb");
    const title = cardEl.querySelector(".ym_gallery_title")?.text.trim() || "";
    if (!videoUrl) continue;
    items.push({
      videoUrl,
      thumbUrl: getBestImgSrc(imgEl),
      alt: imgEl?.getAttribute("alt") || title,
      title,
      isMp4: cardEl.getAttribute("data-type") === "html5video" || /\.mp4($|\?)/i.test(videoUrl),
    });
  }
  return { items };
}

function parseWebWorkSection(sec: HTMLElement): WebWorkHydrated {
  const heading = sec.querySelector(".web-work__heading")?.text.trim() || "";
  const descriptionHtml = sec.querySelector(".web-work__description")?.innerHTML.trim() || "";
  const images: WebWorkImage[] = [];
  for (const imgEl of sec.querySelectorAll(".web-work__gallery-image")) {
    const url = getBestImgSrc(imgEl);
    if (!url) continue;
    images.push({
      url,
      alt: imgEl.getAttribute("alt") || "",
      styleAttr: imgEl.getAttribute("style") || "",
    });
  }
  return { heading, descriptionHtml, images };
}

export function parsePortfolioFromHtml(html: string): PortfolioHydrated | null {
  const root = parse(html);
  const filterSection = root.querySelector("section.owsf");
  const projectsSection = root.querySelector("section#projects");
  if (!projectsSection) {
    return null;
  }

  const showSearch = !root.querySelector(".ows")?.hasAttribute("hidden");
  const showFilters = !root.querySelector(".owf")?.hasAttribute("hidden");
  const initialView = projectsSection.getAttribute("data-initial-view") || "main-only";

  const filterButtons: PortfolioFilterButton[] = [];
  for (const btn of root.querySelectorAll(".owf .owf-btn")) {
    const slug = btn.getAttribute("data-svc") || "";
    if (!slug) continue;
    const spans = btn.querySelectorAll("span").map((s) => s.text.trim());
    filterButtons.push({
      slug,
      lines: spans.length > 0 ? spans : [btn.text.trim()],
    });
  }

  const parseCardElement = (
    el: HTMLElement,
    kind: PortfolioStandardCard["kind"],
    idx: number
  ): PortfolioStandardCard => {
    const imgEl = el.querySelector(".owc-img img");
    const chipEl = el.querySelector(".owc-c");
    const swatches = el.querySelectorAll(".owc-qs i");
    const colorOneMatch = swatches[0]?.getAttribute("style")?.match(/background-color:\s*([^;]+)/i);
    const colorTwoMatch = swatches[1]?.getAttribute("style")?.match(/background-color:\s*([^;]+)/i);
    const style = el.getAttribute("style") || "";
    const orderMatch = style.match(/order:\s*(\d+)/i);
    const anchor = el.tagName.toLowerCase() === "a" ? el : el.querySelector("a.owc");
    const href = anchor?.getAttribute("href") || "";

    return {
      kind,
      id: el.getAttribute("id") || `pf-${kind}-${idx}`,
      projectId: el.getAttribute("data-project-id") || String(idx),
      svc: el.getAttribute("data-svc") || anchor?.getAttribute("data-svc") || "",
      name: el.getAttribute("data-name") || anchor?.getAttribute("data-name") || "",
      order: orderMatch ? Number.parseInt(orderMatch[1], 10) : idx,
      href: href ? normalizeHref(href) : "",
      target: anchor?.getAttribute("target") || undefined,
      imageUrl: getBestImgSrc(imgEl),
      imageAlt: imgEl?.getAttribute("alt") || "",
      colorOne: colorOneMatch?.[1] || "#FBFAF2",
      colorTwo: colorTwoMatch?.[1] || "#F6C55E",
      labelStyle: chipEl?.classList.contains("am") ? "am" : "lv",
      label: chipEl?.text.trim() || "",
      title: el.querySelector(".owc-t")?.text.trim() || "",
      description: el.querySelector(".owc-d")?.text.trim() || "",
      galleryImagesJson: el.getAttribute("data-gallery-images") || undefined,
      documentUrl: el.getAttribute("data-document-url")
        ? resolveWpAssetUrl(el.getAttribute("data-document-url"))
        : undefined,
      documentType: el.getAttribute("data-document-type") || undefined,
      documentTitle: el.getAttribute("data-document-title") || undefined,
      videoUrl: el.getAttribute("data-video-url") || undefined,
      videoTitle: el.getAttribute("data-video-title") || undefined,
    };
  };

  const mainCards: Array<PortfolioStandardCard | PortfolioSeoCard> = [];
  const mainGrid = root.querySelector("#mainWorkGrid");
  if (mainGrid) {
    let idx = 0;
    for (const child of mainGrid.children) {
      if (child.classList.contains("owc")) {
        mainCards.push(parseCardElement(child, "standard", idx++));
      } else if (child.classList.contains("osc")) {
        const style = child.getAttribute("style") || "";
        const orderM = style.match(/order:\s*(\d+)/i);
        const hlM = style.match(/--hl:\s*([^;]+)/i);
        mainCards.push({
          kind: "seo",
          id: child.getAttribute("id") || `pf-seo-${idx}`,
          projectId: child.getAttribute("data-project-id") || String(idx),
          svc: child.getAttribute("data-svc") || "seo",
          name: child.getAttribute("data-name") || "",
          order: orderM ? Number.parseInt(orderM[1], 10) : idx,
          themeClass: child.classList.contains("am") ? "am" : "pu",
          accentColor: hlM?.[1] || "#E8861E",
          topHtml: child.querySelector(".osc-top")?.innerHTML || "",
          bottomHtml: child.querySelector(".osc-b")?.innerHTML || "",
        });
        idx++;
      }
    }
  }

  const graphicMoodboard: PortfolioMoodboardFigure[] = [];
  for (const fig of root.querySelectorAll("#graphicDesignGrid .ogd-t")) {
    const imgEl = fig.querySelector("img");
    graphicMoodboard.push({
      projectId: fig.getAttribute("data-project-id") || "",
      svc: fig.getAttribute("data-svc") || "graphic",
      name: fig.getAttribute("data-name") || "",
      styleAttr: fig.getAttribute("style") || "",
      imageUrl: getBestImgSrc(imgEl),
      imageAlt: imgEl?.getAttribute("alt") || "",
    });
  }

  const galleryLabel = root.querySelector("#galLabel")?.text.trim() || "Sales & Marketing Collateral";
  const galleryItems: PortfolioStandardCard[] = [];
  let gIdx = 0;
  for (const li of root.querySelectorAll("#galGrid > li")) {
    let kind: PortfolioStandardCard["kind"] = "gallery-image";
    if (li.hasAttribute("data-document-url")) kind = "gallery-doc";
    else if (li.hasAttribute("data-video-url")) kind = "gallery-video";
    galleryItems.push(parseCardElement(li, kind, gIdx++));
  }

  const webItems: PortfolioStandardCard[] = [];
  let wIdx = 0;
  for (const li of root.querySelectorAll("#webGrid > li")) {
    webItems.push(parseCardElement(li, "web", wIdx++));
  }

  const projectIds = new Set<string>();
  [...mainCards, ...graphicMoodboard, ...galleryItems, ...webItems].forEach((item) => {
    if (item.projectId) projectIds.add(item.projectId);
  });

  return {
    initialView,
    showSearch: filterSection ? showSearch : true,
    showFilters: filterSection ? showFilters : true,
    filterButtons,
    totalCount: projectIds.size || mainCards.length,
    mainCards,
    graphicMoodboard,
    galleryLabel,
    galleryItems,
    webItems,
  };
}

export async function hydrateUnexposedSections(
  pathname: string,
  sections: PageSection[]
): Promise<PageSection[]> {
  const needsHydration = sections.some((s) =>
    UNEXPOSED_SECTION_LAYOUTS.has(s.acf_fc_layout)
  );
  if (!needsHydration) {
    return sections;
  }

  const html = await fetchPageHtml(pathname);
  if (!html) {
    return sections;
  }

  const root = parse(html);
  const graphicSecs = root.querySelectorAll("section.boo_port_hc_sec").map(parseGraphicWorksSection);
  const brandSecs = root.querySelectorAll("section.bds_hc_sec").map(parseBrandWorkSection);
  const videoSecs = root.querySelectorAll("section.ym_gallery_section").map(parseVideoWorkSection);
  const webSecs = root.querySelectorAll("section.web-work").map(parseWebWorkSection);
  const portfolioData = sections.some((s) => s.acf_fc_layout === "portfolio")
    ? parsePortfolioFromHtml(html)
    : null;

  let gCursor = 0;
  let bCursor = 0;
  let vCursor = 0;
  let wCursor = 0;

  return sections.map((section) => {
    switch (section.acf_fc_layout) {
      case "graphic_works":
        return {
          ...section,
          _hydrated: graphicSecs[gCursor++] ?? null,
        };
      case "brand_work":
        return {
          ...section,
          _hydrated: brandSecs[bCursor++] ?? null,
        };
      case "video_work":
        return {
          ...section,
          _hydrated: videoSecs[vCursor++] ?? null,
        };
      case "web_work":
        return {
          ...section,
          _hydrated: webSecs[wCursor++] ?? null,
        };
      case "portfolio":
        return {
          ...section,
          _hydrated: portfolioData,
        };
      default:
        return section;
    }
  });
}

export async function hydratePortfolioArchive(): Promise<PortfolioHydrated | null> {
  const html = await fetchPageHtml("/our-work/");
  if (!html) return null;
  return parsePortfolioFromHtml(html);
}

export async function hydrateSinglePostExtras(
  slug: string,
  basePath = "/blog"
): Promise<SinglePostExtras> {
  const fallback: SinglePostExtras = {
    leadHtml: "",
    summaryTitle: "TL;DR \u2014 Quick Summary",
    summaryHtml: "",
    faqTitle: "Frequently asked questions",
    faqs: [],
    ctaTitle: "Get help with our services",
    ctaTextHtml: "",
    ctaButtonText: "Get Started",
    ctaButtonUrl: "#contact",
  };

  const cleanBase = basePath.startsWith("/") ? basePath.replace(/\/+$/, "") : `/${basePath.replace(/\/+$/, "")}`;
  const html = await fetchPageHtml(`${cleanBase}/${slug}/`);
  if (!html) {
    return fallback;
  }

  const root = parse(html);
  const leadHtml = root.querySelector(".flog_details_content_lead")?.innerHTML.trim() || "";
  const summaryTitle =
    root.querySelector(".flog_details_callout_title")?.text.trim() || fallback.summaryTitle;
  const summaryHtml =
    root.querySelector(".flog_details_callout_text")?.innerHTML.trim() || "";

  const faqSection = root.querySelector("#flog_details_faqs");
  let faqTitle = fallback.faqTitle;
  const faqs: Array<{ question: string; answerHtml: string }> = [];
  if (faqSection) {
    const h2 = faqSection.querySelector(".flog_details_sec_heading");
    if (h2) {
      const h2Clone = parse(h2.innerHTML);
      h2Clone.querySelector(".flog_details_sec_num")?.remove();
      faqTitle = h2Clone.text.trim() || fallback.faqTitle;
    }
    for (const item of faqSection.querySelectorAll(".flog_details_faq_item")) {
      const q = item.querySelector(".flog_details_faq_btn span")?.text.trim() || "";
      const a = item.querySelector(".flog_details_faq_body")?.innerHTML.trim() || "";
      if (q && a) {
        faqs.push({ question: q, answerHtml: a });
      }
    }
  }

  const ctaSection = root.querySelector("#flog_details_cta");
  let ctaTitle = fallback.ctaTitle;
  let ctaTextHtml = "";
  let ctaButtonText = fallback.ctaButtonText;
  let ctaButtonUrl = fallback.ctaButtonUrl;
  if (ctaSection) {
    const h2 = ctaSection.querySelector(".flog_details_sec_heading");
    if (h2) {
      const h2Clone = parse(h2.innerHTML);
      h2Clone.querySelector(".flog_details_sec_num")?.remove();
      ctaTitle = h2Clone.text.trim() || fallback.ctaTitle;
    }
    ctaTextHtml = ctaSection.querySelector(".flog_details_cta_text")?.innerHTML.trim() || "";
    const btn = ctaSection.querySelector(".flog_details_cta_btn");
    if (btn) {
      ctaButtonText = btn.text.trim() || fallback.ctaButtonText;
      ctaButtonUrl = normalizeHref(btn.getAttribute("href")) || fallback.ctaButtonUrl;
    }
  }

  return {
    leadHtml,
    summaryTitle,
    summaryHtml,
    faqTitle,
    faqs,
    ctaTitle,
    ctaTextHtml,
    ctaButtonText,
    ctaButtonUrl,
  };
}
