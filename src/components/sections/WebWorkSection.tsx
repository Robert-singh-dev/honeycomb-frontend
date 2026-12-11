import {
  cleanText,
  resolveSectionImage,
} from "@/components/sections/section-helpers";
import type { WebWorkHydrated, WebWorkImage } from "@/lib/honeycomb-hydrate";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/web_work.css";

function getRowSize(index: number, maxCols: number, count: number): number {
  const rowCount = Math.ceil(count / maxCols);
  const shortRowSize = Math.floor(count / rowCount);
  const longRowCount = count % rowCount;
  const longRowSize = shortRowSize + 1;
  return index < longRowCount * longRowSize ? longRowSize : shortRowSize;
}

function getWebWorkData(data: BaseSectionData): WebWorkHydrated {
  const heading = cleanText(data.heading);
  const descriptionHtml = cleanText(data.description);
  const rawImages = Array.isArray(data.gallery_images) ? data.gallery_images : [];

  if (rawImages.length === 0 && !heading && !descriptionHtml) {
    const hydrated = data._hydrated as WebWorkHydrated | null | undefined;
    if (hydrated) return hydrated;
  }

  const resolved = rawImages
    .map((item) => resolveSectionImage(item, "", ""))
    .filter((i): i is NonNullable<typeof i> => i !== null);

  const count = resolved.length;
  const images: WebWorkImage[] = resolved.map((img, idx) => {
    const m = getRowSize(idx, 2, count);
    const t = getRowSize(idx, 3, count);
    const d = getRowSize(idx, 4, count);
    return {
      url: img.url,
      alt: img.alt,
      styleAttr: `--ww-mobile-span:${Math.floor(12 / m)}; --ww-tablet-span:${Math.floor(
        12 / t
      )}; --ww-desktop-span:${Math.floor(12 / d)};`,
    };
  });

  return { heading, descriptionHtml, images };
}

export default function WebWorkSection(data: BaseSectionData) {
  const { heading, descriptionHtml, images } = getWebWorkData(data);

  return (
    <section className="web-work">
      <div className="container">
        {heading && <h2 className="web-work__heading">{heading}</h2>}
        {descriptionHtml && (
          <div
            className="web-work__description"
            dangerouslySetInnerHTML={{ __html: descriptionHtml }}
          />
        )}
        {images.length > 0 && (
          <div className="web-work__gallery">
            {images.map((img, idx) => {
              const styleObj: Record<string, string> = {};
              img.styleAttr.split(";").forEach((part) => {
                const [k, v] = part.split(":").map((s) => s.trim());
                if (k && v) styleObj[k] = v;
              });
              return (
                <img
                  key={idx}
                  src={img.url}
                  alt={img.alt}
                  className="web-work__gallery-image"
                  style={styleObj as React.CSSProperties}
                  loading="lazy"
                  decoding="async"
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
