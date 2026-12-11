import {
  cleanText,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/our_work_banner.css";

const MOSAIC_CELLS: Array<[number, number, string]> = [
  [27.054, 0, "#E9E4F5"],
  [30.06, 0, "#ECE8F7"],
  [33.066, 0, "#F0A730"],
  [36.072, 0, "#FADD93"],
  [39.078, 0, "#FADE96"],
  [42.084, 0, "#E8761E"],
  [45.09, 0, "#E97D1F"],
  [48.096, 0, "#EA821F"],
  [51.102, 0, "#EFA32A"],
  [54.108, 0, "#EFA42B"],
  [18.036, 2.956, "#E0D9F4"],
  [27.054, 2.956, "#F6C661"],
  [30.06, 2.956, "#F3B342"],
  [33.066, 2.956, "#FDEFC6"],
  [36.072, 2.956, "#F5BE52"],
  [39.078, 2.956, "#E8711F"],
  [42.084, 2.956, "#E76B20"],
  [45.09, 2.956, "#EA841F"],
  [48.096, 2.956, "#EEA228"],
  [51.102, 2.956, "#EA871F"],
  [54.108, 2.956, "#F2B03C"],
  [12.024, 5.912, "#D8CFF1"],
  [21.042, 5.912, "#D0C6EE"],
  [30.06, 5.912, "#F2AF3B"],
  [33.066, 5.912, "#E65125"],
  [36.072, 5.912, "#E97A1E"],
  [39.078, 5.912, "#EB8B20"],
  [42.084, 5.912, "#EFA52D"],
  [45.09, 5.912, "#F0A62F"],
  [48.096, 5.912, "#F0A831"],
  [51.102, 5.912, "#F0A932"],
  [54.108, 5.912, "#FBE3A4"],
  [21.042, 8.868, "#DCD5F2"],
  [24.048, 8.868, "#5B479B"],
  [27.054, 8.868, "#B9AAE3"],
  [30.06, 8.868, "#E65125"],
  [33.066, 8.868, "#F6C661"],
  [36.072, 8.868, "#E97F1F"],
  [39.078, 8.868, "#E75A23"],
  [42.084, 8.868, "#F8CE71"],
  [45.09, 8.868, "#F2B03C"],
  [48.096, 8.868, "#F3B443"],
  [6.012, 11.824, "#E4DEF5"],
  [15.03, 11.824, "#C4B8E9"],
  [18.036, 11.824, "#9480CF"],
  [21.042, 11.824, "#A997DA"],
  [24.048, 11.824, "#7F69C2"],
  [27.054, 11.824, "#574497"],
  [30.06, 11.824, "#8C77CA"],
  [33.066, 11.824, "#B36E70"],
  [36.072, 11.824, "#EC9120"],
  [39.078, 11.824, "#F7CD6F"],
  [42.084, 11.824, "#F7CD6F"],
  [45.09, 11.824, "#F3B240"],
  [51.102, 11.824, "#FCEAB8"],
  [9.018, 14.78, "#EBE6F7"],
  [12.024, 14.78, "#D4CBEF"],
  [15.03, 14.78, "#C7BBEA"],
  [18.036, 14.78, "#A794D9"],
  [21.042, 14.78, "#5C489C"],
  [24.048, 14.78, "#574497"],
  [27.054, 14.78, "#7C66C0"],
  [30.06, 14.78, "#40317E"],
  [33.066, 14.78, "#6550A6"],
  [36.072, 14.78, "#F1AB36"],
  [39.078, 14.78, "#F1AA33"],
  [12.024, 17.736, "#C7BBEA"],
  [15.03, 17.736, "#9A86D2"],
  [18.036, 17.736, "#B5A6E1"],
  [21.042, 17.736, "#826CC4"],
  [24.048, 17.736, "#7B65BE"],
  [27.054, 17.736, "#3F307C"],
  [30.06, 17.736, "#584598"],
  [39.078, 17.736, "#FCE7AE"],
  [45.09, 17.736, "#EFA52D"],
];

export default function OurWorkBannerSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "top");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow, "Our Work");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingPrefix = cleanText(
    data.heading_prefix,
    "Work that makes people stop, think, and"
  );
  const headingAccent = cleanText(data.heading_accent, "choose you.");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h1");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const subheading = cleanText(
    data.subheading,
    "Across branding, campaigns, websites, digital growth and corporate films, here’s a selection of work we’re proud of."
  );
  const subheadingColor = sanitizeCssColorOrValue(data.subheading_color);
  const showMosaic =
    data.show_mosaic === undefined ? true : Boolean(data.show_mosaic);

  return (
    <section
      id={sectionId}
      className="owh"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      {showMosaic && (
        <div className="owh-px" aria-hidden="true">
          {MOSAIC_CELLS.map(([left, top, bg], idx) => (
            <i
              key={idx}
              style={{
                left: `calc(var(--u) * ${left.toFixed(3)})`,
                top: `calc(var(--u) * ${top.toFixed(3)})`,
                backgroundColor: bg,
              }}
            />
          ))}
        </div>
      )}

      <div className="container wrap owh-in">
        {eyebrow && (
          <p
            className="dch-eb pop"
            style={eyebrowColor ? { color: eyebrowColor } : undefined}
          >
            {eyebrow}
          </p>
        )}

        <DynamicHeading tag={resolvedHeadingTag}
          className="owh-h1 pop"
          style={{
            animationDelay: ".06s",
            ...(headingColor ? { color: headingColor } : {}),
          }}
        >
          <span className="l">
            {headingPrefix}{" "}
            {headingAccent && (
              <span
                className="p"
                style={
                  headingAccentColor
                    ? { color: headingAccentColor }
                    : undefined
                }
              >
                {headingAccent}
              </span>
            )}
          </span>
        </DynamicHeading>

        {subheading && (
          <p
            className="owh-s pop"
            style={{
              animationDelay: ".18s",
              ...(subheadingColor ? { color: subheadingColor } : {}),
            }}
            dangerouslySetInnerHTML={{ __html: subheading }}
          />
        )}
      </div>
    </section>
  );
}
