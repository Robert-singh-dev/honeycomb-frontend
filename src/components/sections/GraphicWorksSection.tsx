"use client";

import { useEffect, useId, useRef } from "react";
import { Fancybox } from "@fancyapps/ui";
import {
  cleanText,
  resolveSectionImage,
  resolveSectionLink,
  SmartLink,
} from "@/components/sections/section-helpers";
import type {
  GraphicWorkLeftCard,
  GraphicWorkRow,
  GraphicWorksHydrated,
} from "@/lib/honeycomb-hydrate";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/graphic_works.css";

function normalizeFromAcf(data: BaseSectionData): GraphicWorksHydrated {
  const hydrated = data._hydrated as GraphicWorksHydrated | null | undefined;
  const rawLeft = Array.isArray(data.left_cards)
    ? (data.left_cards as Array<Record<string, unknown>>)
    : [];
  const rawGallery = Array.isArray(data.gallery_images) ? data.gallery_images : [];

  if (rawLeft.length === 0 && rawGallery.length === 0 && hydrated) {
    return hydrated;
  }

  const leftCards: GraphicWorkLeftCard[] = rawLeft
    .map((card): GraphicWorkLeftCard | null => {
      const img = resolveSectionImage(card.card_image, "", "");
      const tag = cleanText(card.card_tag);
      const title = cleanText(card.card_title);
      const description = cleanText(card.card_description);
      const link = resolveSectionLink(card.card_link);
      if (!img && !tag && !title && !description) return null;
      return {
        url: link?.url || "",
        target: link?.target,
        imageUrl: img?.url || "",
        imageAlt: img?.alt || title,
        tag,
        title,
        description,
      };
    })
    .filter((c): c is GraphicWorkLeftCard => c !== null);

  const imagesPerRowRaw = Number.parseInt(
    String(data.images_per_row ?? 2),
    10
  );
  const perRow = Number.isNaN(imagesPerRowRaw) || imagesPerRowRaw < 1 ? 2 : imagesPerRowRaw;

  const flatImgs = rawGallery
    .map((item) => resolveSectionImage(item, "", "Gallery image"))
    .filter((img): img is NonNullable<typeof img> => img !== null);

  const galleryRows: GraphicWorkRow[] = [];
  for (let i = 0; i < flatImgs.length; i += perRow) {
    const slice = flatImgs.slice(i, i + perRow);
    galleryRows.push({
      columns: slice.length,
      items: slice.map((img, idx) => ({
        url: img.url,
        alt: img.alt || `Gallery image ${i + idx + 1}`,
      })),
    });
  }

  return { leftCards, galleryRows };
}

export default function GraphicWorksSection(data: BaseSectionData) {
  const sectionRef = useRef<HTMLElement>(null);
  const uid = useId().replace(/:/g, "");
  const galleryAttr = `boo_port_hc_gallery_${uid}`;

  const { leftCards, galleryRows } = normalizeFromAcf(data);
  const hasCards = leftCards.length > 0;
  const hasGallery = galleryRows.length > 0;

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    Fancybox.bind(`[data-fancybox="${galleryAttr}"]`, {});

    const cleanups: Array<() => void> = [];
    const rows = root.querySelectorAll(".boo_port_hc_row");
    rows.forEach((row) => {
      const rowEl = row as HTMLElement;
      const frames = Array.from(rowEl.querySelectorAll(".boo_port_hc_frame"));
      const sync = () => {
        let sum = 0;
        frames.forEach((frame) => {
          const fEl = frame as HTMLElement;
          const img = fEl.querySelector("img");
          const ratio =
            img && img.naturalWidth && img.naturalHeight
              ? img.naturalWidth / img.naturalHeight
              : 1;
          fEl.style.setProperty("--r", String(ratio));
          sum += ratio;
        });
        if (sum > 0) {
          rowEl.style.setProperty("--rg", (1 / sum).toFixed(4));
        }
      };

      frames.forEach((frame) => {
        const img = frame.querySelector("img");
        if (img && !img.complete) {
          img.addEventListener("load", sync);
          cleanups.push(() => img.removeEventListener("load", sync));
        }
      });
      sync();
    });

    return () => {
      Fancybox.unbind(`[data-fancybox="${galleryAttr}"]`);
      cleanups.forEach((fn) => fn());
    };
  }, [galleryAttr, galleryRows.length]);

  if (!hasCards && !hasGallery) {
    return null;
  }

  const leftColClass = hasGallery ? "col-md-4" : "col-md-12";
  const galleryColClass = hasCards ? "col-md-8" : "col-md-12";

  return (
    <section ref={sectionRef} className="boo_port_hc_sec">
      <div className="container">
        <div className="row boo_port_hc_layout">
          {hasCards && (
            <div
              className={`col-12 ${leftColClass} d-flex flex-column boo_port_hc_cards`}
            >
              {leftCards.map((card, idx) => {
                const hasBody = Boolean(
                  card.tag || card.title || card.description || card.url
                );
                const inner = (
                  <>
                    {card.imageUrl && (
                      <div className="boo_port_hc_top">
                        <img
                          src={card.imageUrl}
                          alt={card.imageAlt || card.title}
                          decoding="async"
                        />
                        <div
                          className="boo_port_hc_notch"
                          aria-hidden="true"
                        />
                        <div
                          className="boo_port_hc_boxes"
                          aria-hidden="true"
                        >
                          <span className="boo_port_hc_btop" />
                          <span className="boo_port_hc_bbot" />
                        </div>
                      </div>
                    )}
                    {hasBody && (
                      <div className="boo_port_hc_bot">
                        {card.tag && (
                          <span className="boo_port_hc_tag">{card.tag}</span>
                        )}
                        {card.title && (
                          <h3 className="boo_port_hc_title">{card.title}</h3>
                        )}
                        {(card.description || card.url) && (
                          <div className="d-flex justify-content-between align-items-end">
                            {card.description && (
                              <p className="boo_port_hc_desc">
                                {card.description}
                              </p>
                            )}
                            {card.url && (
                              <span
                                className="boo_port_hc_arrow ml-auto"
                                aria-hidden="true"
                              >
                                &#8594;
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                );

                return card.url ? (
                  <SmartLink
                    key={idx}
                    className="boo_port_hc_left"
                    href={card.url}
                    target={card.target}
                    aria-label={card.title || card.tag || "View project"}
                  >
                    {inner}
                  </SmartLink>
                ) : (
                  <div key={idx} className="boo_port_hc_left">
                    {inner}
                  </div>
                );
              })}
            </div>
          )}

          {hasGallery && (
            <div className={`col-12 ${galleryColClass}`}>
              <div className="boo_port_hc_right">
                {galleryRows.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="boo_port_hc_row"
                    style={
                      {
                        "--boo-row-columns": row.columns,
                      } as React.CSSProperties
                    }
                  >
                    {row.items.map((img, iIdx) => (
                      <a
                        key={iIdx}
                        className="boo_port_hc_frame"
                        href={img.url}
                        data-fancybox={galleryAttr}
                        aria-label={img.alt || `Gallery image ${iIdx + 1}`}
                      >
                        <img
                          src={img.url}
                          alt={img.alt}
                          loading={rIdx === 0 && iIdx === 0 ? "eager" : "lazy"}
                          decoding="async"
                        />
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
