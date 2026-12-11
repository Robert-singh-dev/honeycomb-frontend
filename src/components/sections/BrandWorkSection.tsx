import {
  cleanText,
  resolveSectionImage,
  resolveSectionLink,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BrandWorkCard, BrandWorkHydrated } from "@/lib/honeycomb-hydrate";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/brand_work.css";

function getBrandWorkCards(data: BaseSectionData): BrandWorkCard[] {
  const raw = Array.isArray(data.showcase_cards)
    ? (data.showcase_cards as Array<Record<string, unknown>>)
    : [];

  if (raw.length === 0) {
    const hydrated = data._hydrated as BrandWorkHydrated | null | undefined;
    return hydrated?.cards ?? [];
  }

  return raw
    .map((card) => {
      const img = resolveSectionImage(card.card_image, "", "");
      if (!img) return null;
      const link = resolveSectionLink(card.card_link);
      const title = cleanText(card.card_title);
      return {
        url: link?.url || "",
        target: link?.target,
        imageUrl: img.url,
        imageAlt: img.alt || title,
        squareColor: (card.square_color === "prp" ? "prp" : "ylw") as
          | "prp"
          | "ylw",
        tagColor: (card.tag_color === "ylw" ? "ylw" : "prp") as
          | "ylw"
          | "prp",
        tag: cleanText(card.card_tag),
        title,
        description: cleanText(card.card_description),
      };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);
}

export default function BrandWorkSection(data: BaseSectionData) {
  const cards = getBrandWorkCards(data);

  if (cards.length === 0) {
    return null;
  }

  return (
    <section className="bds_hc_sec py-4 py-md-5">
      <div className="container px-3 px-md-4">
        <div className="row g-3 g-xl-4">
          {cards.map((card, index) => {
            const squareClass = `bds_hc_sq_${card.squareColor}`;
            const tagClass = `bds_hc_tag_${card.tagColor}`;

            const body = (
              <>
                <div className="bds_hc_img_wrap">
                  {card.imageUrl && (
                    <img
                      src={card.imageUrl}
                      className="bds_hc_img"
                      alt={card.imageAlt || card.title}
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  )}
                  <span className={`bds_hc_sq ${squareClass}`} />
                </div>

                <div className="bds_hc_body">
                  {card.tag && (
                    <span className={`bds_hc_tag ${tagClass}`}>{card.tag}</span>
                  )}
                  {card.title && (
                    <h3 className="bds_hc_title">{card.title}</h3>
                  )}
                  {card.description && (
                    <p className="bds_hc_desc">{card.description}</p>
                  )}
                  {card.url && (
                    <span className="bds_hc_arrow" aria-hidden="true">
                      <svg className="ic oww-x" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M14 4h6v6M20 4l-9 9" />
                        <path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
                      </svg>
                    </span>
                  )}
                </div>
              </>
            );

            return (
              <div key={index} className="col-12 col-sm-6 col-lg-3">
                {card.url ? (
                  <SmartLink
                    href={card.url}
                    target={card.target}
                    className="bds_hc_card"
                    aria-label={card.title}
                  >
                    {body}
                  </SmartLink>
                ) : (
                  <div className="bds_hc_card">{body}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
