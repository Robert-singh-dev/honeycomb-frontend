import {
  cleanText,
  resolveSectionImage,
  resolveSectionLink,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/branding_intro.css";

export default function BrandingIntroSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "top");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const line1 = cleanText(data.heading_line_1);
  const line2 = cleanText(data.heading_line_2);
  const line3 = cleanText(data.heading_line_3);
  const subheading = cleanText(data.subheading);
  const subheadingColor = sanitizeCssColorOrValue(data.subheading_color);

  const primaryBtn = resolveSectionLink(data.primary_button, "", "#contact");
  const secondaryBtn = resolveSectionLink(data.secondary_button, "", "#work");

  const s1Num = cleanText(data.stat_1_number, "18");
  const s1Suf = data.stat_1_suffix !== undefined ? String(data.stat_1_suffix) : "+";
  const s1Lbl = cleanText(data.stat_1_label, "Years of Experience");

  const s2Num = cleanText(data.stat_2_number, "50");
  const s2Suf = data.stat_2_suffix !== undefined ? String(data.stat_2_suffix) : "+";
  const s2Lbl = cleanText(data.stat_2_label, "Brands Transformed");

  const s3Num = cleanText(data.stat_3_number, "200");
  const s3Suf = data.stat_3_suffix !== undefined ? String(data.stat_3_suffix) : "+";
  const s3Lbl = cleanText(data.stat_3_label, "Satisfied Clients");

  const img1 = resolveSectionImage(
    data.wall_image_1,
    "/assets/images/b11e5b1c9b0c34000a3626622271d27a.webp",
    "Office building with a purple facade and a white hexagon sign"
  );
  const img2 = resolveSectionImage(
    data.wall_image_2,
    "/assets/images/2f550bd428aeb9275febef2faa7e8b1d.webp",
    "Stack of business cards with a hexagon logo"
  );
  const img3 = resolveSectionImage(
    data.wall_image_3,
    "/assets/images/12ed572626c8fdc142558b62cd378cd7.webp",
    "Brand Guidelines book on a purple background"
  );
  const img4 = resolveSectionImage(
    data.wall_image_4,
    "/assets/images/1b6d2d1c948afea31e031e2ed11c5742.webp",
    "Laptop showing a website headed Building Sustainable Spaces"
  );
  const img5 = resolveSectionImage(
    data.wall_image_5,
    "/assets/images/9072ba392b38933c5c8abc785a99e562.webp",
    "Hexagon logo embossed on textured paper"
  );

  return (
    <section
      id={sectionId}
      className="bh"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="wrap container">
        <div className="bh-top">
          <h1 className="bh-h1">
            {line1 && (
              <span className="l pop" style={{ animationDelay: ".05s" }}>
                {line1}
              </span>
            )}{" "}
            {line2 && (
              <span className="l pop" style={{ animationDelay: ".12s" }}>
                {line2}
              </span>
            )}{" "}
            {line3 && (
              <span className="l p pop" style={{ animationDelay: ".19s" }}>
                {line3}
              </span>
            )}
          </h1>

          <div className="pop" style={{ animationDelay: ".3s" }}>
            {subheading && (
              <h2
                className="bh-h2"
                style={subheadingColor ? { color: subheadingColor } : undefined}
                dangerouslySetInnerHTML={{ __html: subheading }}
              />
            )}
            <div className="bh-ctas">
              {primaryBtn && primaryBtn.title && (
                <SmartLink
                  className="btn"
                  href={primaryBtn.url}
                  target={primaryBtn.target}
                >
                  {primaryBtn.title}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </SmartLink>
              )}
              {secondaryBtn && secondaryBtn.title && (
                <SmartLink
                  className="btn btn-ghost"
                  href={secondaryBtn.url}
                  target={secondaryBtn.target}
                >
                  {secondaryBtn.title}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </SmartLink>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="wall">
        {img1 && (
          <div className="wt w-tote">
            <img src={img1.url} alt={img1.alt} />
          </div>
        )}
        <div className="wt st st-pur w-s1">
          <p className="st-n">
            {s1Num}
            <span>{s1Suf}</span>
          </p>
          <p className="st-l">{s1Lbl}</p>
        </div>
        {img2 && (
          <div className="wt w-stat">
            <img src={img2.url} alt={img2.alt} />
          </div>
        )}
        {img3 && (
          <div className="wt w-poster">
            <img src={img3.url} alt={img3.alt} />
          </div>
        )}
        {img4 && (
          <div className="wt w-bb">
            <img src={img4.url} alt={img4.alt} />
          </div>
        )}
        <div className="wt st st-amb w-s2">
          <p className="st-n">
            {s2Num}
            <span>{s2Suf}</span>
          </p>
          <p className="st-l">{s2Lbl}</p>
        </div>
        <div className="wt px w-pcard" aria-hidden="true">
          <i style={{ "--x": "28.8%", "--y": "20.7%", "--o": 0.18, "--d": "0s" } as React.CSSProperties} />
          <i style={{ "--x": "70.7%", "--y": "20.7%", "--o": 0.64, "--d": "1.2s" } as React.CSSProperties} />
          <i style={{ "--x": "42.8%", "--y": "34.1%", "--o": 0.82, "--d": ".6s" } as React.CSSProperties} />
          <i style={{ "--x": "70.7%", "--y": "48%", "--o": 0.84, "--d": "2.1s" } as React.CSSProperties} />
          <i style={{ "--x": "28.8%", "--y": "61.4%", "--o": 0.55, "--d": "1.6s" } as React.CSSProperties} />
          <i style={{ "--x": "56.8%", "--y": "61.4%", "--o": 0.94, "--d": ".3s" } as React.CSSProperties} />
          <i style={{ "--x": "70.7%", "--y": "75.2%", "--o": 0.16, "--d": "2.6s" } as React.CSSProperties} />
        </div>
        <div className="wt st st-blk w-s3">
          <p className="st-n">
            {s3Num}
            <span>{s3Suf}</span>
          </p>
          <p className="st-l">{s3Lbl}</p>
        </div>
        {img5 && (
          <div className="wt w-book">
            <img src={img5.url} alt={img5.alt} />
          </div>
        )}
      </div>
    </section>
  );
}
