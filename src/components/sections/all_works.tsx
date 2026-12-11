"use client";

import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Swiper from "swiper";
import { Autoplay } from "swiper/modules";
import {
  cleanText,
  resolveSectionLink,
  sanitizeSectionId,
  SmartLink,
  type ResolvedLink,
} from "@/components/sections/section-helpers";
import { resolveWpAssetUrl } from "@/lib/site-config";
import type { AcfImageField, BaseSectionData } from "@/types/sections";
import "@/styles/flexible/all_works.css";

type WorkTabKey =
  | "all"
  | "graphic"
  | "branding"
  | "marketing"
  | "web"
  | "seo"
  | "films";

type ProjectGroupKey = Exclude<WorkTabKey, "all">;
type BrandingPalette = "indelox" | "ayana" | "mudkart";

interface ResolvedWorkImage {
  url: string;
  alt: string;
}

interface NormalizedVideoSource {
  rawUrl: string;
  embedUrlWithAutoplay: string;
  direct: boolean;
}

interface ActiveVideoState {
  title: string;
  src: string;
  direct: boolean;
}

interface BrandingCardItem {
  id: string;
  palette: BrandingPalette;
  img: ResolvedWorkImage;
  badge: string;
  title: string;
  desc: string;
  link: ResolvedLink | null;
  searchText: string;
}

interface WebCardItem {
  id: string;
  img: ResolvedWorkImage;
  title: string;
  visitLabel: string;
  link: ResolvedLink | null;
  searchText: string;
}

interface GraphicSlideItem {
  id: string;
  img: ResolvedWorkImage;
  caption: string;
  link: ResolvedLink | null;
  searchText: string;
}

interface GraphicGroupItem {
  id: string;
  heading: string;
  slides: GraphicSlideItem[];
}

interface MarketingSlideItem {
  id: string;
  img: ResolvedWorkImage;
  title: string;
  subtitle: string;
  link: ResolvedLink | null;
  searchText: string;
}

interface MarketingRowItem {
  id: string;
  slides: MarketingSlideItem[];
}

interface SeoStoryEntry {
  label: string;
  detail: string;
}

interface SeoCardItem {
  id: string;
  img: ResolvedWorkImage;
  badge: string;
  title: string;
  story: SeoStoryEntry[];
  resultsBadge: string;
  stats: SeoStoryEntry[];
  link: ResolvedLink | null;
  searchText: string;
}

interface FilmCardItem {
  id: string;
  img: ResolvedWorkImage;
  duration: string;
  videoTitle: string;
  description: string;
  video: NormalizedVideoSource | null;
  searchText: string;
}

const DEFAULTS = {
  section_label: "Project Filter Section",
  count_single: "Showing {count} project",
  count_plural: "Showing {count} projects",
  close_label: "Close video",
  search_placeholder: "Search projects here",
  clear_label: "Clear filters",
  empty_message: "No matching projects found. Try a different keyword.",
  tab_all: "All",
  tab_branding: "Branding Services",
  tab_graphic: "Graphic Design",
  tab_marketing: "Marketing\nCollateral",
  tab_web: "Web & Digital\nExperience",
  tab_seo: "SEO & AI Search\n(AEO & GEO)",
  tab_films: "Corporate Films\n& Videos",
} as const;

const TAB_ORDER: readonly WorkTabKey[] = [
  "all",
  "graphic",
  "branding",
  "marketing",
  "web",
  "seo",
  "films",
];

const ALWAYS_VISIBLE_TABS = new Set<WorkTabKey>([
  "all",
  "graphic",
  "marketing",
]);

const GROUP_RENDER_ORDER: readonly ProjectGroupKey[] = [
  "branding",
  "web",
  "graphic",
  "marketing",
  "seo",
  "films",
];

const GROUP_PREFIX: Record<ProjectGroupKey, string> = {
  branding: "BD",
  web: "Web_digi",
  graphic: "Graphic",
  marketing: "Market_coll",
  seo: "SEO",
  films: "video",
};

const BRANDING_PALETTES = new Set<BrandingPalette>([
  "indelox",
  "ayana",
  "mudkart",
]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asRecordArray(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isPlainRecord) : [];
}

function normalizeSearchText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function resolveWorkImage(item: Record<string, unknown>): ResolvedWorkImage {
  const rawImage = item.image;
  let url = "";
  let objectAlt = "";

  if (isPlainRecord(rawImage)) {
    const imgField = rawImage as AcfImageField;
    if (typeof imgField.url === "string" && imgField.url.trim()) {
      url = resolveWpAssetUrl(imgField.url);
    }
    objectAlt = cleanText(imgField.alt);
  } else if (
    typeof rawImage === "string" &&
    rawImage.trim() !== "" &&
    !/^\d+$/.test(rawImage.trim())
  ) {
    url = resolveWpAssetUrl(rawImage);
  }

  if (!url) {
    const fallbackUrl = cleanText(item.image_url);
    if (fallbackUrl) {
      url = resolveWpAssetUrl(fallbackUrl);
    }
  }

  const alt =
    cleanText(item.alt) ||
    objectAlt ||
    cleanText(item.title) ||
    cleanText(item.caption) ||
    "";

  return { url, alt };
}

function hasImageValue(item: Record<string, unknown>): boolean {
  const rawImage = item.image;
  if (isPlainRecord(rawImage)) {
    return Boolean(rawImage.url || rawImage.ID || rawImage.id);
  }
  if (typeof rawImage === "number") {
    return rawImage > 0;
  }
  if (typeof rawImage === "string") {
    return rawImage.trim() !== "";
  }
  return cleanText(item.image_url) !== "";
}

function resolveOptionalCardLink(rawLink: unknown): ResolvedLink | null {
  const link = resolveSectionLink(rawLink);
  if (!link || !link.url || link.url === "#") {
    return null;
  }
  return link;
}

function normalizeWorkVideoUrl(raw: unknown): NormalizedVideoSource | null {
  const trimmed = cleanText(raw);
  if (!/^https:\/\//i.test(trimmed)) {
    return null;
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:") return null;
      return {
        rawUrl: parsed.href,
        embedUrlWithAutoplay: parsed.href,
        direct: true,
      };
    } catch {
      return null;
    }
  }

  const ytMatch = trimmed.match(
    /^https:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|watch\?(?:[^#]*&)?v=)|youtu\.be\/)([\w-]{11})(?:[?&#/]|$)/i
  );
  if (ytMatch) {
    const base = `https://www.youtube-nocookie.com/embed/${ytMatch[1]}`;
    const autoplayUrl = new URL(base);
    autoplayUrl.searchParams.set("autoplay", "1");
    return {
      rawUrl: base,
      embedUrlWithAutoplay: autoplayUrl.href,
      direct: false,
    };
  }

  const vimeoMatch = trimmed.match(
    /^https:\/\/(?:(?:www\.)?vimeo\.com\/|player\.vimeo\.com\/video\/)(\d+)(?:[?&#/]|$)/i
  );
  if (vimeoMatch) {
    const base = `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    const autoplayUrl = new URL(base);
    autoplayUrl.searchParams.set("autoplay", "1");
    return {
      rawUrl: base,
      embedUrlWithAutoplay: autoplayUrl.href,
      direct: false,
    };
  }

  return null;
}

function CardWrapper({
  link,
  className,
  children,
}: {
  link: ResolvedLink | null;
  className: string;
  children: ReactNode;
}) {
  if (link) {
    return (
      <SmartLink href={link.url} target={link.target} className={className}>
        {children}
      </SmartLink>
    );
  }
  return <div className={className}>{children}</div>;
}

function renderMultilineText(text: string): ReactNode {
  const parts = text.split(/\r?\n/);
  return parts.map((part, idx) => (
    <Fragment key={idx}>
      {idx > 0 && <br />}
      {part}
    </Fragment>
  ));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

interface WorkSliderRowProps {
  variant: "graphic" | "marketing";
  rowIndex: number;
  sliderKey: string;
  slideCount: number;
  hasSearchQuery: boolean;
  children: ReactNode;
}

function WorkSliderRow({
  variant,
  rowIndex,
  sliderKey,
  slideCount,
  hasSearchQuery,
  children,
}: WorkSliderRowProps) {
  const sliderElRef = useRef<HTMLDivElement>(null);
  const swiperRef = useRef<Swiper | null>(null);
  const isGraphic = variant === "graphic";

  useEffect(() => {
    const el = sliderElRef.current;
    if (!el || slideCount < 2) {
      swiperRef.current = null;
      return;
    }

    const reduced = prefersReducedMotion();
    const instance = new Swiper(el, {
      modules: [Autoplay],
      slidesPerView: "auto",
      rewind: true,
      loop: true,
      speed: reduced ? 0 : isGraphic ? 750 : 800,
      grabCursor: true,
      watchOverflow: true,
      watchSlidesProgress: true,
      autoplay: reduced
        ? false
        : {
            delay: isGraphic ? 2400 : rowIndex % 2 === 1 ? 2900 : 2500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          },
      breakpoints: {
        0: { spaceBetween: isGraphic ? 14 : 16 },
        576: { spaceBetween: isGraphic ? 18 : 22 },
        768: { spaceBetween: isGraphic ? 22 : 28 },
        1200: { spaceBetween: isGraphic ? 26 : 34 },
        1400: { spaceBetween: isGraphic ? 30 : 40 },
      },
    });

    instance.update();
    instance.slideTo(0, 0);
    swiperRef.current = instance;

    return () => {
      instance.destroy(true, true);
      swiperRef.current = null;
    };
  }, [sliderKey, isGraphic, rowIndex, slideCount]);

  useEffect(() => {
    const sw = swiperRef.current;
    if (!sw) return;

    if (hasSearchQuery || prefersReducedMotion() || sw.isLocked) {
      sw.autoplay?.stop();
    } else {
      sw.autoplay?.start();
    }
  }, [sliderKey, hasSearchQuery]);

  return (
    <div
      key={sliderKey}
      ref={sliderElRef}
      className={`swiper ${GROUP_PREFIX[variant]}_hc_swiper`}
    >
      <div className="swiper-wrapper">{children}</div>
    </div>
  );
}

export default function AllWorksSection(data: BaseSectionData) {
  const reactUid = useId().replace(/:/g, "");
  const uid = `hc-portfolio-${reactUid}`;
  const sectionId = sanitizeSectionId(data.section_id, uid);

  const [activeTab, setActiveTab] = useState<WorkTabKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideo, setActiveVideo] = useState<ActiveVideoState | null>(null);

  const tabsRailRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Partial<Record<WorkTabKey, HTMLButtonElement | null>>>({});
  const dialogRef = useRef<HTMLDialogElement>(null);

  const labels = useMemo(
    () => ({
      sectionLabel: cleanText(data.section_label, DEFAULTS.section_label),
      countSingle: cleanText(data.count_single, DEFAULTS.count_single),
      countPlural: cleanText(data.count_plural, DEFAULTS.count_plural),
      closeLabel: cleanText(data.close_label, DEFAULTS.close_label),
      searchPlaceholder: cleanText(
        data.search_placeholder,
        DEFAULTS.search_placeholder
      ),
      clearLabel: cleanText(data.clear_label, DEFAULTS.clear_label),
      emptyMessage: cleanText(data.empty_message, DEFAULTS.empty_message),
      tabLabels: {
        all: cleanText(data.tab_all, DEFAULTS.tab_all),
        branding: cleanText(data.tab_branding, DEFAULTS.tab_branding),
        graphic: cleanText(data.tab_graphic, DEFAULTS.tab_graphic),
        marketing: cleanText(data.tab_marketing, DEFAULTS.tab_marketing),
        web: cleanText(data.tab_web, DEFAULTS.tab_web),
        seo: cleanText(data.tab_seo, DEFAULTS.tab_seo),
        films: cleanText(data.tab_films, DEFAULTS.tab_films),
      } satisfies Record<WorkTabKey, string>,
    }),
    [data]
  );

  const normalized = useMemo(() => {
    const branding: BrandingCardItem[] = asRecordArray(data.branding_projects).map(
      (item, index) => {
        const rawPalette = cleanText(item.palette).toLowerCase() as BrandingPalette;
        const palette: BrandingPalette = BRANDING_PALETTES.has(rawPalette)
          ? rawPalette
          : "indelox";
        const img = resolveWorkImage(item);
        const badge = cleanText(item.badge);
        const title = cleanText(item.title);
        const desc = cleanText(item.desc);
        const link = resolveOptionalCardLink(item.link);
        return {
          id: `branding-${index}`,
          palette,
          img,
          badge,
          title,
          desc,
          link,
          searchText: normalizeSearchText([badge, title, desc, img.alt].join(" ")),
        };
      }
    );

    const web: WebCardItem[] = asRecordArray(data.web_projects).map(
      (item, index) => {
        const img = resolveWorkImage(item);
        const title = cleanText(item.title);
        const visitLabel = cleanText(item.visit_label, "Visit site");
        const link = resolveOptionalCardLink(item.link);
        return {
          id: `web-${index}`,
          img,
          title,
          visitLabel,
          link,
          searchText: normalizeSearchText(
            [title, link ? visitLabel : "", img.alt].join(" ")
          ),
        };
      }
    );

    const graphic: GraphicGroupItem[] = asRecordArray(data.graphic_groups)
      .map((row, groupIdx): GraphicGroupItem | null => {
        const heading = cleanText(row.heading);
        const slides = asRecordArray(row.slides).map(
          (slide, slideIdx): GraphicSlideItem => {
            const img = resolveWorkImage(slide);
            const caption = cleanText(slide.caption);
            const link = resolveOptionalCardLink(slide.link);
            return {
              id: `graphic-${groupIdx}-${slideIdx}`,
              img,
              caption,
              link,
              searchText: normalizeSearchText(
                [heading, caption, img.alt].join(" ")
              ),
            };
          }
        );
        if (slides.length === 0) return null;
        return {
          id: `graphic-group-${groupIdx}`,
          heading,
          slides,
        };
      })
      .filter((group): group is GraphicGroupItem => group !== null);

    // Keep marketing cards in ACF order and render up to six per slider row.
    const flatMarketingCards: Record<string, unknown>[] = [];
    for (const row of asRecordArray(data.marketing_rows)) {
      const rowSlides = asRecordArray(row.slides);
      if (rowSlides.length > 0) {
        flatMarketingCards.push(...rowSlides);
      } else if (cleanText(row.title) || hasImageValue(row)) {
        flatMarketingCards.push(row);
      }
    }

    const marketing: MarketingRowItem[] = [];
    for (let i = 0; i < flatMarketingCards.length; i += 6) {
      const chunkIndex = marketing.length;
      const chunk = flatMarketingCards.slice(i, i + 6).map(
        (slide, slideIdx): MarketingSlideItem => {
          const img = resolveWorkImage(slide);
          const title = cleanText(slide.title);
          const subtitle = cleanText(slide.subtitle);
          const link = resolveOptionalCardLink(slide.link);
          return {
            id: `marketing-${chunkIndex}-${slideIdx}`,
            img,
            title,
            subtitle,
            link,
            searchText: normalizeSearchText(
              [title, subtitle, img.alt].join(" ")
            ),
          };
        }
      );
      if (chunk.length > 0) {
        marketing.push({
          id: `marketing-row-${chunkIndex}`,
          slides: chunk,
        });
      }
    }

    const seo: SeoCardItem[] = asRecordArray(data.seo_projects).map(
      (item, index) => {
        const img = resolveWorkImage(item);
        const badge = cleanText(item.badge);
        const title = cleanText(item.title);
        const story = asRecordArray(item.story).map((entry) => ({
          label: cleanText(entry.label),
          detail: cleanText(entry.detail),
        }));
        const resultsBadge = cleanText(item.results_badge);
        const stats = asRecordArray(item.stats).map((entry) => ({
          label: cleanText(entry.label),
          detail: cleanText(entry.detail),
        }));
        const link = resolveOptionalCardLink(item.link);
        const searchText = normalizeSearchText(
          [
            badge,
            title,
            ...story.flatMap((entry) => [entry.label, entry.detail]),
            resultsBadge,
            ...stats.flatMap((entry) => [entry.label, entry.detail]),
            img.alt,
          ].join(" ")
        );
        return {
          id: `seo-${index}`,
          img,
          badge,
          title,
          story,
          resultsBadge,
          stats,
          link,
          searchText,
        };
      }
    );

    const films: FilmCardItem[] = asRecordArray(data.film_projects).map(
      (item, index) => {
        const img = resolveWorkImage(item);
        const duration = cleanText(item.duration);
        const videoTitle = cleanText(item.video_title);
        const description = cleanText(item.description);
        const video = normalizeWorkVideoUrl(item.video_url);
        return {
          id: `films-${index}`,
          img,
          duration,
          videoTitle,
          description,
          video,
          searchText: normalizeSearchText(
            [duration, videoTitle, description, img.alt].join(" ")
          ),
        };
      }
    );

    const graphicCount = graphic.reduce((sum, g) => sum + g.slides.length, 0);
    const marketingCount = marketing.reduce(
      (sum, row) => sum + row.slides.length,
      0
    );
    const totalCount =
      branding.length +
      web.length +
      graphicCount +
      marketingCount +
      seo.length +
      films.length;

    return {
      branding,
      web,
      graphic,
      marketing,
      seo,
      films,
      totalCount,
      hasCategoryItems: {
        branding: branding.length > 0,
        web: web.length > 0,
        graphic: graphicCount > 0,
        marketing: marketingCount > 0,
        seo: seo.length > 0,
        films: films.length > 0,
      } satisfies Record<ProjectGroupKey, boolean>,
    };
  }, [data]);

  const visibleTabs = useMemo(() => {
    return TAB_ORDER.filter((key) => {
      if (ALWAYS_VISIBLE_TABS.has(key)) return true;
      return normalized.hasCategoryItems[key as ProjectGroupKey];
    });
  }, [normalized.hasCategoryItems]);

  const cleanedQuery = normalizeSearchText(searchQuery);
  const hasSearchQuery = cleanedQuery.length > 0;

  const filtered = useMemo(() => {
    const isGroupSelected = (key: ProjectGroupKey) =>
      activeTab === "all" || activeTab === key;

    const matchCard = (text: string) =>
      !cleanedQuery || text.includes(cleanedQuery);

    const branding = isGroupSelected("branding")
      ? normalized.branding.filter((item) => matchCard(item.searchText))
      : [];

    const web = isGroupSelected("web")
      ? normalized.web.filter((item) => matchCard(item.searchText))
      : [];

    const graphic = isGroupSelected("graphic")
      ? normalized.graphic
          .map((group) => ({
            ...group,
            slides: group.slides.filter((slide) => matchCard(slide.searchText)),
          }))
          .filter((group) => group.slides.length > 0)
      : [];

    const marketing = isGroupSelected("marketing")
      ? normalized.marketing
          .map((row) => ({
            ...row,
            slides: row.slides.filter((slide) => matchCard(slide.searchText)),
          }))
          .filter((row) => row.slides.length > 0)
      : [];

    const seo = isGroupSelected("seo")
      ? normalized.seo.filter((item) => matchCard(item.searchText))
      : [];

    const films = isGroupSelected("films")
      ? normalized.films.filter((item) => matchCard(item.searchText))
      : [];

    const groupCounts: Record<ProjectGroupKey, number> = {
      branding: branding.length,
      web: web.length,
      graphic: graphic.reduce((sum, g) => sum + g.slides.length, 0),
      marketing: marketing.reduce((sum, r) => sum + r.slides.length, 0),
      seo: seo.length,
      films: films.length,
    };

    const total = Object.values(groupCounts).reduce((sum, n) => sum + n, 0);

    return {
      branding,
      web,
      graphic,
      marketing,
      seo,
      films,
      groupCounts,
      total,
    };
  }, [activeTab, cleanedQuery, normalized]);

  useEffect(() => {
    const dialogEl = dialogRef.current;
    if (!dialogEl) return;

    if (activeVideo && !dialogEl.open) {
      dialogEl.showModal();
    }
  }, [activeVideo]);

  if (normalized.totalCount === 0) {
    return null;
  }

  function activateTab(tabKey: WorkTabKey) {
    setActiveTab(tabKey);
    const reduced = prefersReducedMotion();

    panelRef.current?.animate?.(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: reduced ? 0 : 300 }
    );

    const rail = tabsRailRef.current;
    const button = tabButtonRefs.current[tabKey];
    if (rail && button && rail.scrollWidth > rail.clientWidth) {
      const delta =
        button.getBoundingClientRect().left - rail.getBoundingClientRect().left;
      rail.scrollBy({
        left: delta + (button.offsetWidth - rail.clientWidth) / 2,
        behavior: reduced ? "instant" : "smooth",
      });
    }
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    const keyMap: Record<string, number> = {
      ArrowRight: (index + 1) % visibleTabs.length,
      ArrowLeft: (index + visibleTabs.length - 1) % visibleTabs.length,
      Home: 0,
      End: visibleTabs.length - 1,
    };

    const targetIdx = keyMap[event.key];
    if (!Number.isInteger(targetIdx)) return;

    event.preventDefault();
    const nextKey = visibleTabs[targetIdx];
    tabButtonRefs.current[nextKey]?.focus();
    activateTab(nextKey);
  }

  function handleClear() {
    setSearchQuery("");
    activateTab("all");
  }

  const countTemplate =
    filtered.total === 1 ? labels.countSingle : labels.countPlural;
  const countText = countTemplate.replace(/\{count\}/g, String(filtered.total));

  const visibleGroupTypes = GROUP_RENDER_ORDER.filter(
    (type) => filtered.groupCounts[type] > 0
  );

  return (
    <section
      className="Hc_work_chinna_section"
      id={sectionId}
      data-hc-portfolio=""
      data-single={labels.countSingle}
      data-plural={labels.countPlural}
      aria-label={labels.sectionLabel}
    >
      <div className="container">
        <div className="Hc_work_chinna_search_wrap">
          <div className="Hc_work_chinna_search_box">
            <svg
              className="Hc_work_chinna_search_icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7.5" />
              <line x1="20" y1="20" x2="16.5" y2="16.5" />
            </svg>
            <input
              type="search"
              className="Hc_work_chinna_search_input"
              autoComplete="off"
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
        </div>

        <div className="Hc_work_chinna_tabs_scroll" ref={tabsRailRef}>
          <ul
            className="nav Hc_work_chinna_tabs_nav"
            role="tablist"
            aria-label={labels.sectionLabel}
          >
            {visibleTabs.map((key, idx) => {
              const isSelected = activeTab === key;
              return (
                <li
                  key={key}
                  className={`Hc_work_chinna_tab_item${
                    key === "all" ? " Hc_work_chinna_tab_item_all" : ""
                  }`}
                  role="presentation"
                >
                  <button
                    ref={(el) => {
                      tabButtonRefs.current[key] = el;
                    }}
                    className={`Hc_work_chinna_tab_btn${
                      isSelected ? " active" : ""
                    }`}
                    type="button"
                    role="tab"
                    id={`${uid}-tab-${key}`}
                    data-category={key}
                    aria-controls={`${uid}-results`}
                    tabIndex={isSelected ? 0 : -1}
                    aria-selected={isSelected}
                    onClick={() => activateTab(key)}
                    onKeyDown={(event) => handleTabKeyDown(event, idx)}
                  >
                    <span>{renderMultilineText(labels.tabLabels[key])}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="Hc_work_chinna_meta_bar">
          <p className="Hc_work_chinna_count_text" aria-live="polite">
            {countText}
          </p>
          <button
            type="button"
            className="Hc_work_chinna_clear_btn"
            onClick={handleClear}
          >
            <svg
              className="Hc_work_chinna_clear_icon"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
              <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
            </svg>
            <span>{labels.clearLabel}</span>
          </button>
        </div>

        <div className="tab-content Hc_work_chinna_tab_content">
          <div
            ref={panelRef}
            className="tab-pane fade show active Hc_work_chinna_tab_pane"
            role="tabpanel"
            tabIndex={0}
            id={`${uid}-results`}
            aria-labelledby={`${uid}-tab-${activeTab}`}
          >
            {visibleGroupTypes.map((type, groupIndex) => {
              const gapClass = groupIndex > 0 ? " Hc_work_chinna_row_gap" : "";

              if (type === "branding") {
                return (
                  <div
                    key={type}
                    className={`row ${GROUP_PREFIX.branding}_hc_grid Hc_work_chinna_group_row${gapClass}`}
                    data-project-group="branding"
                  >
                    {filtered.branding.map((item) => (
                      <div
                        key={item.id}
                        data-project-card=""
                        className="col-12 col-md-6 col-lg-4 BD_hc_col"
                      >
                        <CardWrapper link={item.link} className="BD_hc_card">
                          <div
                            className={`BD_hc_media${
                              item.palette === "indelox"
                                ? " BD_hc_media_white"
                                : ""
                            }`}
                          >
                            {item.img.url && (
                              <img
                                src={item.img.url}
                                className="BD_hc_img"
                                alt={item.img.alt}
                                loading="lazy"
                              />
                            )}
                            <svg
                              className="BD_hc_notch_svg"
                              viewBox="0 0 400 26"
                              preserveAspectRatio="none"
                              aria-hidden="true"
                            >
                              <path
                                d="M0 26 L0 18 Q0 2 18 2 L274 2 C288 2 290 23 304 23 L384 23 Q400 23 400 11 L400 26 Z"
                                fill="#ffffff"
                              />
                            </svg>
                            <span className="BD_hc_swatches" aria-hidden="true">
                              <span
                                className={`BD_hc_swatch_tr BD_hc_swatch_${item.palette}_tr`}
                              />
                              <span
                                className={`BD_hc_swatch_bl BD_hc_swatch_${item.palette}_bl`}
                              />
                            </span>
                          </div>
                          <div className="BD_hc_body">
                            <span
                              className={`BD_hc_badge ${
                                item.palette === "indelox"
                                  ? "BD_hc_badge_branding"
                                  : "BD_hc_badge_service"
                              }`}
                            >
                              {item.badge}
                            </span>
                            <h3 className="BD_hc_title">{item.title}</h3>
                            <p className="BD_hc_desc">{item.desc}</p>
                            {item.link && (
                              <div className="BD_hc_footer">
                                <svg
                                  className="BD_hc_arrow"
                                  viewBox="0 0 20 20"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <line x1="4" y1="10" x2="16" y2="10" />
                                  <polyline points="11 5 16 10 11 15" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </CardWrapper>
                      </div>
                    ))}
                  </div>
                );
              }

              if (type === "web") {
                return (
                  <div
                    key={type}
                    className={`row ${GROUP_PREFIX.web}_hc_grid Hc_work_chinna_group_row${gapClass}`}
                    data-project-group="web"
                  >
                    {filtered.web.map((item) => (
                      <div
                        key={item.id}
                        data-project-card=""
                        className="col-12 col-md-6 col-lg-4 Web_digi_hc_col"
                      >
                        <CardWrapper link={item.link} className="Web_digi_hc_card">
                          <div className="Web_digi_hc_media">
                            {item.img.url && (
                              <img
                                src={item.img.url}
                                className="Web_digi_hc_img"
                                alt={item.img.alt}
                                loading="lazy"
                              />
                            )}
                          </div>
                          <div className="Web_digi_hc_body">
                            <h3 className="Web_digi_hc_title">{item.title}</h3>
                            {item.link && (
                              <span className="Web_digi_hc_visit">
                                <span>{item.visitLabel}</span>
                                <svg
                                  className="Web_digi_hc_arrow"
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.9"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <line x1="4" y1="12" x2="12" y2="4" />
                                  <polyline points="5.5 4 12 4 12 10.5" />
                                </svg>
                              </span>
                            )}
                          </div>
                        </CardWrapper>
                      </div>
                    ))}
                  </div>
                );
              }

              if (type === "graphic") {
                return (
                  <div
                    key={type}
                    className={`${GROUP_PREFIX.graphic}_hc_wrap${gapClass}`}
                    data-project-group="graphic"
                  >
                    {filtered.graphic.map((group, rowIdx) => {
                      const sliderKey = `${group.id}:${group.slides
                        .map((s) => s.id)
                        .join(",")}`;
                      return (
                        <div
                          key={group.id}
                          className="Graphic_hc_group Hc_work_chinna_group_row"
                          data-slide-row=""
                        >
                          {group.heading && (
                            <div className="Graphic_hc_header">
                              <h3 className="Graphic_hc_heading">
                                {group.heading}
                              </h3>
                            </div>
                          )}
                          <WorkSliderRow
                            variant="graphic"
                            rowIndex={rowIdx}
                            sliderKey={sliderKey}
                            slideCount={group.slides.length}
                            hasSearchQuery={hasSearchQuery}
                          >
                            {group.slides.map((slide) => (
                              <div
                                key={slide.id}
                                data-project-card=""
                                className="swiper-slide Graphic_hc_slide"
                              >
                                <CardWrapper
                                  link={slide.link}
                                  className="Graphic_hc_card"
                                >
                                  <div className="Graphic_hc_img_wrap">
                                    {slide.img.url && (
                                      <img
                                        src={slide.img.url}
                                        className="Graphic_hc_img"
                                        alt={slide.img.alt}
                                        loading="lazy"
                                      />
                                    )}
                                  </div>
                                  <p className="Graphic_hc_caption">
                                    {slide.caption}
                                  </p>
                                </CardWrapper>
                              </div>
                            ))}
                          </WorkSliderRow>
                        </div>
                      );
                    })}
                  </div>
                );
              }

              if (type === "marketing") {
                return (
                  <div
                    key={type}
                    className={`${GROUP_PREFIX.marketing}_hc_wrap${gapClass}`}
                    data-project-group="marketing"
                  >
                    {filtered.marketing.map((row, rowIdx) => {
                      const sliderKey = `${row.id}:${row.slides
                        .map((s) => s.id)
                        .join(",")}`;
                      return (
                        <div
                          key={row.id}
                          className="Market_coll_hc_row Hc_work_chinna_group_row"
                          data-slide-row=""
                        >
                          <WorkSliderRow
                            variant="marketing"
                            rowIndex={rowIdx}
                            sliderKey={sliderKey}
                            slideCount={row.slides.length}
                            hasSearchQuery={hasSearchQuery}
                          >
                            {row.slides.map((slide) => (
                              <div
                                key={slide.id}
                                data-project-card=""
                                className="swiper-slide Market_coll_hc_slide"
                              >
                                <CardWrapper
                                  link={slide.link}
                                  className="Market_coll_hc_card"
                                >
                                  <div className="Market_coll_hc_img_wrap">
                                    {slide.img.url && (
                                      <img
                                        src={slide.img.url}
                                        className="Market_coll_hc_img"
                                        alt={slide.img.alt}
                                        loading="lazy"
                                      />
                                    )}
                                  </div>
                                  <h4 className="Market_coll_hc_title">
                                    {slide.title}
                                  </h4>
                                  <p className="Market_coll_hc_subtitle">
                                    {slide.subtitle}
                                  </p>
                                </CardWrapper>
                              </div>
                            ))}
                          </WorkSliderRow>
                        </div>
                      );
                    })}
                  </div>
                );
              }

              if (type === "seo") {
                return (
                  <div
                    key={type}
                    className={`row ${GROUP_PREFIX.seo}_hc_grid Hc_work_chinna_group_row${gapClass}`}
                    data-project-group="seo"
                  >
                    {filtered.seo.map((item) => (
                      <div
                        key={item.id}
                        data-project-card=""
                        className="col-12 col-lg-6 SEO_hc_col"
                      >
                        <CardWrapper link={item.link} className="SEO_hc_card">
                          <div className="SEO_hc_media">
                            {item.img.url && (
                              <img
                                src={item.img.url}
                                className="SEO_hc_img"
                                alt={item.img.alt}
                                loading="lazy"
                              />
                            )}
                          </div>
                          <div className="SEO_hc_body">
                            <span className="SEO_hc_badge">{item.badge}</span>
                            <h3 className="SEO_hc_title">{item.title}</h3>
                            <div className="SEO_hc_split">
                              <div className="SEO_hc_story">
                                {item.story.map((entry, idx) => (
                                  <p key={idx} className="SEO_hc_story_item">
                                    <span className="SEO_hc_story_label">
                                      {entry.label}
                                    </span>{" "}
                                    {entry.detail}
                                  </p>
                                ))}
                              </div>
                              <div className="SEO_hc_results">
                                <span className="SEO_hc_results_badge">
                                  {item.resultsBadge}
                                </span>
                                <div className="SEO_hc_stats_list">
                                  {item.stats.map((entry, idx) => (
                                    <div key={idx} className="SEO_hc_stat_item">
                                      <span className="SEO_hc_stat_val">
                                        {entry.label}
                                      </span>
                                      <span className="SEO_hc_stat_desc">
                                        {entry.detail}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <span className="SEO_hc_swatches" aria-hidden="true">
                              <span className="SEO_hc_swatch_tr" />
                              <span className="SEO_hc_swatch_bl" />
                            </span>
                          </div>
                        </CardWrapper>
                      </div>
                    ))}
                  </div>
                );
              }

              return (
                <div
                  key={type}
                  className={`row ${GROUP_PREFIX.films}_hc_grid Hc_work_chinna_group_row${gapClass}`}
                  data-project-group="films"
                >
                  {filtered.films.map((item) => (
                    <div
                      key={item.id}
                      data-project-card=""
                      className="col-12 col-md-6 col-lg-4 video_hc_col"
                    >
                      <button
                        type="button"
                        className="video_hc_card"
                        data-video-title={item.videoTitle}
                        data-video-src={item.video?.rawUrl || ""}
                        disabled={!item.video}
                        onClick={() => {
                          if (!item.video) return;
                          setActiveVideo({
                            title: item.videoTitle,
                            src: item.video.embedUrlWithAutoplay,
                            direct: item.video.direct,
                          });
                        }}
                      >
                        <div className="video_hc_thumb_wrap">
                          {item.img.url && (
                            <img
                              src={item.img.url}
                              className="thumbnail_image"
                              alt={item.img.alt}
                              loading="lazy"
                            />
                          )}
                          <div className="video_hc_overlay">
                            <span
                              className="video_hc_play_btn"
                              aria-hidden="true"
                            >
                              <svg
                                className="video_hc_play_icon"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <polygon points="6 4 20 12 6 20 6 4" />
                              </svg>
                            </span>
                          </div>
                          <span className="video_hc_duration">
                            {item.duration}
                          </span>
                        </div>
                        <div className="video_hc_body">
                          <h3 className="video_hc_title">{item.videoTitle}</h3>
                          <p className="video_hc_desc">{item.description}</p>
                        </div>
                      </button>
                    </div>
                  ))}
                </div>
              );
            })}

            <div
              className="Hc_work_chinna_empty_state"
              style={{ display: filtered.total > 0 ? "none" : "block" }}
            >
              {labels.emptyMessage}
            </div>
          </div>
        </div>
      </div>

      {normalized.films.length > 0 && (
        <dialog
          ref={dialogRef}
          className="video_hc_dialog"
          aria-labelledby={`${uid}-title`}
          onClose={() => setActiveVideo(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              event.currentTarget.close();
            }
          }}
        >
          <div className="video_hc_modal_content">
            <div className="video_hc_modal_header">
              <h4 className="video_hc_modal_title" id={`${uid}-title`}>
                {activeVideo?.title || ""}
              </h4>
              <button
                type="button"
                className="video_hc_modal_close"
                aria-label={labels.closeLabel}
                onClick={() => dialogRef.current?.close()}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
                  <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
                </svg>
              </button>
            </div>
            <div className="video_hc_modal_body">
              <div className="video_hc_player_wrap">
                {activeVideo &&
                  (activeVideo.direct ? (
                    <video
                      className="video_hc_player"
                      controls
                      playsInline
                      autoPlay
                      src={activeVideo.src}
                    />
                  ) : (
                    <iframe
                      className="video_hc_player"
                      src={activeVideo.src}
                      title={activeVideo.title}
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  ))}
              </div>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
