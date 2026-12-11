"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

const KNOWN_SEGMENT_LABELS: Record<string, string> = {
  about: "About",
  blog: "Blog",
  "branding-services": "Branding Services",
  "creative-design-services": "Creative Design Services",
  "graphic-design": "Graphic Design",
  "corporate-presentations": "Corporate Presentations",
  "annual-sustainability-reports": "Annual & Sustainability Reports",
  "sales-marketing-collateral": "Sales & Marketing Collateral",
  "creative-retainer-services": "Creative Retainer Services",
  "web-digital-experience": "Web & Digital Experience",
  "ui-ux-design": "UI/UX Design",
  "website-design-development": "Website Design & Development",
  "digital-growth": "Digital Growth",
  "seo-ai-search-aeo-geo-and-meta-campaigns":
    "SEO & AI Search (AEO & GEO) and Meta Campaigns",
  "corporate-films": "Corporate Films",
  "it-technology": "IT Technology",
  "manufacturing-b2b": "Manufacturing & B2B",
  healthcare: "Healthcare",
  retail: "Retail",
  lifestyle: "Lifestyle",
  fmcg: "FMCG",
  "our-work": "Our Work",
  "our-process": "Our Process",
  contact: "Contact",
  "privacy-policy": "Privacy Policy",
  portfolio: "Portfolio",
  "case-studyanamala": "Case Study Anamala",
  "case-study-photostop": "Case Study Photostop",
};

function formatSegmentLabel(segment: string): string {
  if (KNOWN_SEGMENT_LABELS[segment]) {
    return KNOWN_SEGMENT_LABELS[segment];
  }
  return decodeURIComponent(segment)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function Breadcrumbs({ items }: { items?: BreadcrumbItem[] }) {
  const pathname = usePathname() || "/";

  if (pathname === "/") {
    return null;
  }

  let crumbs = items;
  if (!crumbs || crumbs.length === 0) {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length === 0) {
      return null;
    }

    crumbs = [{ label: "Home", href: "/" }];
    let cumulative = "";
    segments.forEach((seg, idx) => {
      cumulative += `/${seg}`;
      const isLast = idx === segments.length - 1;
      crumbs!.push({
        label: formatSegmentLabel(seg),
        href: isLast ? undefined : `${cumulative}/`,
      });
    });
  }

  if (crumbs.length < 2) {
    return null;
  }

  return (
    <div className="container">
      <nav className="hc0-breadcrumbs" aria-label="Breadcrumb">
        <ol className="hc0-breadcrumbs__list">
          {crumbs.map((item, idx) => (
            <li key={`${item.label}-${idx}`} className="hc0-breadcrumbs__item">
              {item.href ? (
                <Link className="hc0-breadcrumbs__link" href={item.href}>
                  {item.label}
                </Link>
              ) : (
                <span className="hc0-breadcrumbs__current" aria-current="page">
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
