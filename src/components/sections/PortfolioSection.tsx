"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SmartLink } from "@/components/sections/section-helpers";
import type {
  PortfolioHydrated,
  PortfolioStandardCard,
} from "@/lib/honeycomb-hydrate";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/portfolio.css";

type ViewerState =
  | null
  | {
      mode: "images";
      images: Array<{ url: string; alt: string }>;
      index: number;
    }
  | {
      mode: "document";
      url: string;
      docType: string;
      title: string;
    }
  | {
      mode: "video";
      url: string;
      title: string;
    };

function getYouTubeEmbedUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    let videoId = "";
    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.replace("/", "");
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId =
        parsed.searchParams.get("v") ||
        parsed.pathname.split("/").filter(Boolean).pop() ||
        "";
    }
    if (!videoId) return "";
    return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
  } catch {
    return "";
  }
}

export default function PortfolioSection(data: BaseSectionData) {
  const hydrated = data._hydrated as PortfolioHydrated | null | undefined;
  const dialogRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeSvc, setActiveSvc] = useState<string | null>(null);
  const [viewer, setViewer] = useState<ViewerState>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const portfolioData: PortfolioHydrated = useMemo(() => {
    if (hydrated) return hydrated;
    return {
      initialView: "main-only",
      showSearch: true,
      showFilters: true,
      filterButtons: [],
      totalCount: 0,
      mainCards: [],
      graphicMoodboard: [],
      galleryLabel: "Sales & Marketing Collateral",
      galleryItems: [],
      webItems: [],
    };
  }, [hydrated]);

  const queryLower = searchQuery.trim().toLowerCase();
  const isDefaultState = queryLower === "" && !activeSvc;

  const filteredMain = useMemo(() => {
    return portfolioData.mainCards.filter((item) => {
      const svcMatch = !activeSvc || item.svc === activeSvc;
      const qMatch =
        !queryLower || item.name.toLowerCase().includes(queryLower);
      return svcMatch && qMatch;
    });
  }, [portfolioData.mainCards, activeSvc, queryLower]);

  const filteredGraphic = useMemo(() => {
    return portfolioData.graphicMoodboard.filter((item) => {
      const svcMatch = !activeSvc || item.svc === activeSvc;
      const qMatch =
        !queryLower || item.name.toLowerCase().includes(queryLower);
      return svcMatch && qMatch;
    });
  }, [portfolioData.graphicMoodboard, activeSvc, queryLower]);

  const filteredGallery = useMemo(() => {
    return portfolioData.galleryItems.filter((item) => {
      const svcMatch = !activeSvc || item.svc === activeSvc;
      const qMatch =
        !queryLower || item.name.toLowerCase().includes(queryLower);
      return svcMatch && qMatch;
    });
  }, [portfolioData.galleryItems, activeSvc, queryLower]);

  const filteredWeb = useMemo(() => {
    return portfolioData.webItems.filter((item) => {
      const svcMatch = !activeSvc || item.svc === activeSvc;
      const qMatch =
        !queryLower || item.name.toLowerCase().includes(queryLower);
      return svcMatch && qMatch;
    });
  }, [portfolioData.webItems, activeSvc, queryLower]);

  const showOnlyMain =
    isDefaultState && portfolioData.initialView === "main-only";

  const showMainGrid = filteredMain.length > 0;
  const showGraphicGrid = !showOnlyMain && filteredGraphic.length > 0;
  const showGallerySection = !showOnlyMain && filteredGallery.length > 0;
  const showWebSection = !showOnlyMain && filteredWeb.length > 0;

  const isGraphicOnlyView =
    !showOnlyMain &&
    filteredMain.length === 0 &&
    filteredGallery.length === 0 &&
    filteredWeb.length === 0 &&
    filteredGraphic.length > 0;

  const visibleProjectCount = useMemo(() => {
    if (isGraphicOnlyView) {
      return filteredGraphic.length;
    }
    const ids = new Set<string>();
    const pool = [
      ...filteredMain,
      ...filteredGraphic,
      ...filteredGallery,
      ...filteredWeb,
    ];
    pool.forEach((item) => {
      if (item.projectId) ids.add(item.projectId);
    });
    return ids.size;
  }, [
    isGraphicOnlyView,
    filteredMain,
    filteredGraphic,
    filteredGallery,
    filteredWeb,
  ]);

  const activeFilterLabel = useMemo(() => {
    if (!activeSvc) return portfolioData.galleryLabel;
    const found = portfolioData.filterButtons.find(
      (b) => b.slug === activeSvc
    );
    return found ? found.lines.join(" ") : portfolioData.galleryLabel;
  }, [activeSvc, portfolioData.filterButtons, portfolioData.galleryLabel]);

  useEffect(() => {
    if (!viewer) {
      document.body.style.overflow = "";
      document.body.classList.remove("hc-pf-modal-open");
      return;
    }

    document.body.style.overflow = "hidden";
    document.body.classList.add("hc-pf-modal-open");

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setViewer(null);
      } else if (viewer.mode === "images") {
        if (e.key === "ArrowRight") {
          setViewer((prev) =>
            prev && prev.mode === "images" && prev.index < prev.images.length - 1
              ? { ...prev, index: prev.index + 1 }
              : prev
          );
        } else if (e.key === "ArrowLeft") {
          setViewer((prev) =>
            prev && prev.mode === "images" && prev.index > 0
              ? { ...prev, index: prev.index - 1 }
              : prev
          );
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      document.body.classList.remove("hc-pf-modal-open");
    };
  }, [viewer]);

  function openGalleryItem(item: PortfolioStandardCard) {
    if (item.galleryImagesJson) {
      try {
        const imgs = JSON.parse(item.galleryImagesJson) as Array<{
          url: string;
          alt?: string;
        }>;
        if (Array.isArray(imgs) && imgs.length > 0) {
          setViewer({
            mode: "images",
            images: imgs.map((g) => ({
              url: g.url,
              alt: g.alt || item.title,
            })),
            index: 0,
          });
          return;
        }
      } catch {
        // Ignore invalid JSON
      }
    }
    if (item.documentUrl) {
      setViewer({
        mode: "document",
        url: item.documentUrl,
        docType: (item.documentType || "pdf").toLowerCase(),
        title: item.documentTitle || item.title || "Portfolio Document",
      });
      return;
    }
    if (item.videoUrl) {
      setViewer({
        mode: "video",
        url: item.videoUrl,
        title: item.videoTitle || item.title || "Portfolio Video",
      });
    }
  }

  function clearFilters() {
    setSearchQuery("");
    setActiveSvc(null);
  }

  function toggleFullscreen() {
    const el = dialogRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      setIsFullscreen(false);
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
      setIsFullscreen(true);
    }
  }

  const totalVisibleItems =
    filteredMain.length +
    filteredGraphic.length +
    filteredGallery.length +
    filteredWeb.length;

  return (
    <>
      <section
        className="owsf"
        aria-label="Search and filter projects"
        hidden={!portfolioData.showSearch && !portfolioData.showFilters}
      >
        <div className="container wrap">
          <div className="ows" role="search" hidden={!portfolioData.showSearch}>
            <label className="ows-f">
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx={10.5} cy={10.5} r={6.5} />
                <path d="M15.5 15.5l5 5" />
              </svg>
              <span className="vh">Search projects by name</span>
              <input
                className="ows-i"
                id="work-search"
                type="search"
                placeholder="Search projects here"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>
            <button
              className="ows-x"
              id="clearSearch"
              type="button"
              aria-label="Clear search"
              hidden={!queryLower}
              onClick={() => setSearchQuery("")}
            >
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div
            className="owf"
            role="group"
            aria-label="Filter projects by service"
            hidden={!portfolioData.showFilters}
          >
            {portfolioData.filterButtons.map((btn) => {
              const isActive = activeSvc === btn.slug;
              return (
                <button
                  key={btn.slug}
                  type="button"
                  className={`owf-btn${isActive ? " active is-active on" : ""}`}
                  data-svc={btn.slug}
                  aria-pressed={isActive}
                  onClick={() =>
                    setActiveSvc((prev) =>
                      prev === btn.slug ? null : btn.slug
                    )
                  }
                >
                  {btn.lines.map((line, lIdx) => (
                    <span key={lIdx}>{line}</span>
                  ))}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="projects"
        className="owp"
        aria-label="Projects"
        data-initial-view={portfolioData.initialView}
      >
        <div className="container wrap">
          <div className="owr">
            <p className="owr-n" id="projectsCount" aria-live="polite">
              {!isDefaultState
                ? `Showing ${visibleProjectCount} ${
                    isGraphicOnlyView
                      ? visibleProjectCount === 1
                        ? "artwork"
                        : "artworks"
                      : visibleProjectCount === 1
                        ? "project"
                        : "projects"
                  }`
                : `Showing all ${visibleProjectCount} projects`}
            </p>
            <button
              className="owr-x"
              id="clearAllFilters"
              type="button"
              style={{ display: !isDefaultState ? "inline-flex" : "none" }}
              onClick={clearFilters}
            >
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
              Clear filters
            </button>
          </div>

          {/* MAIN PROJECT GRID */}
          {showMainGrid && (
            <div className="owg" id="mainWorkGrid">
              {filteredMain.map((card, idx) => {
                if (card.kind === "seo") {
                  return (
                    <article
                      key={card.id || idx}
                      className={`osc ${card.themeClass}`}
                      id={card.id}
                      style={
                        {
                          order: card.order,
                          "--hl": card.accentColor,
                        } as React.CSSProperties
                      }
                      data-svc={card.svc}
                      data-name={card.name}
                      data-project-id={card.projectId}
                    >
                      <span
                        className="osc-top"
                        dangerouslySetInnerHTML={{ __html: card.topHtml }}
                      />
                      <span
                        className="osc-b"
                        dangerouslySetInnerHTML={{ __html: card.bottomHtml }}
                      />
                    </article>
                  );
                }

                return (
                  <SmartLink
                    key={card.id || idx}
                    className="owc"
                    id={card.id}
                    href={card.href || "#"}
                    target={card.target}
                    style={{ order: card.order }}
                    data-svc={card.svc}
                    data-name={card.name}
                    data-project-id={card.projectId}
                  >
                    <span className="owc-img">
                      {card.imageUrl && (
                        <img
                          src={card.imageUrl}
                          alt={card.imageAlt || card.title}
                          loading="lazy"
                        />
                      )}
                      <span className="owc-qs" aria-hidden="true">
                        <i style={{ backgroundColor: card.colorOne }} />
                        <i style={{ backgroundColor: card.colorTwo }} />
                      </span>
                    </span>
                    <span className="owc-pnl">
                      <span className="owc-tab" aria-hidden="true" />
                      <span className={`owc-c ${card.labelStyle}`}>
                        {card.label}
                      </span>
                      <h3 className="owc-t">{card.title}</h3>
                      <p className="owc-d">{card.description}</p>
                      <svg
                        className="ic owc-ar"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </SmartLink>
                );
              })}
            </div>
          )}

          {/* GRAPHIC DESIGN MOODBOARD */}
          {showGraphicGrid && (
            <div
              className="ogd"
              id="graphicDesignGrid"
              role="list"
              aria-label="Graphic design work"
              style={{ "--ratio": "1439 / 885" } as React.CSSProperties}
            >
              {filteredGraphic.map((fig, idx) => {
                const styleObj: Record<string, string> = {};
                fig.styleAttr.split(";").forEach((part) => {
                  const [k, v] = part.split(":").map((s) => s.trim());
                  if (k && v) styleObj[k] = v;
                });
                return (
                  <figure
                    key={idx}
                    className="ogd-t"
                    role="listitem"
                    style={{
                      ...(styleObj as React.CSSProperties),
                      cursor: "zoom-in",
                    }}
                    data-svc={fig.svc}
                    data-name={fig.name}
                    data-project-id={fig.projectId}
                    onClick={() =>
                      setViewer({
                        mode: "images",
                        images: [
                          {
                            url: fig.imageUrl,
                            alt: fig.imageAlt || "Graphic Design Artwork",
                          },
                        ],
                        index: 0,
                      })
                    }
                  >
                    <img
                      src={fig.imageUrl}
                      alt={fig.imageAlt}
                      loading="lazy"
                    />
                  </figure>
                );
              })}
            </div>
          )}

          {/* GALLERY / DOCUMENTS / VIDEOS */}
          {showGallerySection && (
            <div className="owl" id="gallerySection">
              <span className="owl-chip" id="galLabel">
                {activeFilterLabel}
              </span>
              <ul className="owl-grid oww-g" id="galGrid">
                {filteredGallery.map((item, idx) => (
                  <li
                    key={idx}
                    className="owc"
                    role="button"
                    tabIndex={0}
                    style={{ order: item.order, cursor: "pointer" }}
                    onClick={() => openGalleryItem(item)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openGalleryItem(item);
                      }
                    }}
                  >
                    <span className="owc-img">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.imageAlt || item.title}
                          loading="lazy"
                        />
                      ) : (
                        <span className="owc-doc-format">
                          {(item.documentType || "DOC").toUpperCase()}
                        </span>
                      )}
                      {item.kind === "gallery-image" && (
                        <span className="owc-qs" aria-hidden="true">
                          <i style={{ backgroundColor: item.colorOne }} />
                          <i style={{ backgroundColor: item.colorTwo }} />
                        </span>
                      )}
                    </span>
                    <span className="owc-pnl">
                      <span className="owc-tab" aria-hidden="true" />
                      <span className={`owc-c ${item.labelStyle}`}>
                        {item.label ||
                          (item.documentType
                            ? item.documentType.toUpperCase()
                            : "Video")}
                      </span>
                      {item.title && <h3 className="owc-t">{item.title}</h3>}
                      {item.description && (
                        <p className="owc-d">{item.description}</p>
                      )}
                      <svg
                        className="ic owc-ar"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* WEB & DIGITAL EXPERIENCE */}
          {showWebSection && (
            <div className="oww" id="webSection">
              <span className="owl-chip">Web &amp; Digital Experience</span>
              <ul className="oww-g" id="webGrid">
                {filteredWeb.map((item, idx) => (
                  <li key={idx} style={{ order: item.order }}>
                    <SmartLink
                      className="owc"
                      href={item.href || "#"}
                      target={item.target}
                    >
                      <span className="owc-img">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.imageAlt || item.title}
                            loading="lazy"
                          />
                        )}
                      </span>
                      <span className="owc-pnl">
                        <span className="owc-tab" aria-hidden="true" />
                        <span className={`owc-c ${item.labelStyle}`}>
                          {item.label}
                        </span>
                        <h3 className="owc-t">{item.title}</h3>
                        <p className="owc-d">{item.description}</p>
                        <svg
                          className="ic owc-ar"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </span>
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* EMPTY STATE */}
          {totalVisibleItems === 0 && (
            <div className="owe" id="emptyState">
              <p className="owe-t">No projects match your search.</p>
              <button
                className="btn btn-ghost"
                id="emptyClearBtn"
                type="button"
                onClick={clearFilters}
              >
                Clear filters
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* MODAL DOCUMENT / IMAGE / VIDEO VIEWER */}
      {viewer && (
        <div
          className="owv"
          id="docViewer"
          role="dialog"
          aria-modal="true"
          aria-label="Media viewer"
        >
          <button
            className="owv-scrim"
            id="owvScrim"
            type="button"
            aria-label="Close viewer"
            onClick={() => setViewer(null)}
            style={{ zIndex: 1 }}
          />
          <div
            ref={dialogRef}
            className={`owv-d${viewer.mode === "video" ? " vid" : ""}${
              isFullscreen ? " big" : ""
            }`}
            id="owvDialog"
            style={{ zIndex: 2 }}
          >
            <div className="owv-bar" style={{ position: "relative", zIndex: 5 }}>
              <span className="owv-ct" id="owvCounter" aria-live="polite">
                {viewer.mode === "images"
                  ? `${viewer.index + 1} / ${viewer.images.length}`
                  : viewer.title}
              </span>
              <span className="owv-sp" />
              <button
                className="owv-ib"
                id="owvBigToggle"
                type="button"
                aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
                onClick={toggleFullscreen}
              >
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
              </button>
              <button
                className="owv-ib"
                id="owvCloseBtn"
                type="button"
                aria-label="Close viewer"
                onClick={() => setViewer(null)}
              >
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {viewer.mode !== "video" && (
              <div
                className={`owv-stage${
                  viewer.mode === "document" ? " is-document-view" : ""
                }`}
                id="owvStage"
              >
                {viewer.mode === "images" && (
                  <>
                    <div className="owv-pg on" id="owvMainView">
                      <img
                        id="owvPageImg"
                        src={viewer.images[viewer.index]?.url || ""}
                        alt={viewer.images[viewer.index]?.alt || ""}
                        draggable={false}
                        style={{ display: "block" }}
                      />
                    </div>
                    {viewer.images.length > 1 && (
                      <>
                        <button
                          className="owv-nav l"
                          id="owvPrevBtn"
                          type="button"
                          aria-label="Previous page"
                          disabled={viewer.index <= 0}
                          onClick={() =>
                            setViewer((prev) =>
                              prev && prev.mode === "images" && prev.index > 0
                                ? { ...prev, index: prev.index - 1 }
                                : prev
                            )
                          }
                        >
                          <svg
                            className="ic"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path d="M15 5l-7 7 7 7" />
                          </svg>
                        </button>
                        <button
                          className="owv-nav r"
                          id="owvNextBtn"
                          type="button"
                          aria-label="Next page"
                          disabled={viewer.index >= viewer.images.length - 1}
                          onClick={() =>
                            setViewer((prev) =>
                              prev &&
                              prev.mode === "images" &&
                              prev.index < prev.images.length - 1
                                ? { ...prev, index: prev.index + 1 }
                                : prev
                            )
                          }
                        >
                          <svg
                            className="ic"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </>
                    )}
                  </>
                )}

                {viewer.mode === "document" && (
                  viewer.docType === "ppt" || viewer.docType === "pptx" ? (
                    <div
                      className="owv-ph"
                      style={{
                        width: "100%",
                        height: "100%",
                        aspectRatio: "auto",
                        borderRadius: 0,
                        padding: "32px 24px",
                        textAlign: "center",
                      }}
                    >
                      <i
                        className="bi bi-file-earmark-slides"
                        aria-hidden="true"
                        style={{ fontSize: "2.5rem", color: "#5c489c" }}
                      />
                      <b>{viewer.title}</b>
                      <span>
                        PowerPoint presentation ({viewer.docType.toUpperCase()})
                      </span>
                      <a
                        href={viewer.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="btn mt-3"
                      >
                        Open / Download File
                      </a>
                    </div>
                  ) : (
                    <iframe
                      className="owv-document-frame"
                      id="owvDocumentFrame"
                      src={`${viewer.url}#view=FitH`}
                      title={viewer.title}
                      allowFullScreen
                      style={{ display: "block", position: "relative", zIndex: 1 }}
                    />
                  )
                )}
              </div>
            )}

            {viewer.mode === "video" && (
              <div
                className="owv-video"
                id="owvVideo"
                style={{ display: "flex" }}
              >
                {getYouTubeEmbedUrl(viewer.url) ? (
                  <iframe
                    id="owvIframeEl"
                    src={getYouTubeEmbedUrl(viewer.url)}
                    title={viewer.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    style={{
                      display: "block",
                      width: "100%",
                      height: "100%",
                      border: 0,
                    }}
                  />
                ) : (
                  <video
                    id="owvVideoEl"
                    src={viewer.url}
                    controls
                    playsInline
                    preload="metadata"
                    style={{ display: "block" }}
                  />
                )}
              </div>
            )}

            {viewer.mode === "images" && viewer.images.length > 1 && (
              <div
                className="owv-strip"
                id="owvStrip"
                role="tablist"
                aria-label="Pages"
              >
                {viewer.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`hc-pf-thumb${
                      idx === viewer.index ? " is-active" : ""
                    }`}
                    role="tab"
                    aria-label={`View image ${idx + 1}`}
                    onClick={() =>
                      setViewer((prev) =>
                        prev && prev.mode === "images"
                          ? { ...prev, index: idx }
                          : prev
                      )
                    }
                  >
                    <img src={img.url} alt={img.alt} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
