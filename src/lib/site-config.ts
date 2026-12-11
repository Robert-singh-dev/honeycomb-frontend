export const HONEYCOMB_ORIGIN = "https://www.honeycombindia.net";

export function getWordPressPublicBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_WORDPRESS_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return HONEYCOMB_ORIGIN;
}

/**
 * Resolves relative `/wp-content/...`, `/assets/images/...`, or WP domain assets
 * into absolute URLs pointing at WordPress CDN/server.
 */
export function resolveWpAssetUrl(url: string | null | undefined): string {
  if (!url || typeof url !== "string") {
    return "";
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return "";
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  const base = HONEYCOMB_ORIGIN;
  if (trimmed.startsWith("/assets/images/")) {
    return `${base}/wp-content/themes/honeycomb0${trimmed}`;
  }
  if (trimmed.startsWith("/")) {
    return `${base}${trimmed}`;
  }
  return `${base}/wp-content/themes/honeycomb0/assets/images/${trimmed}`;
}

/**
 * Converts internal honeycombindia.net links into clean local Next.js routes
 * while preserving external URLs, tel:, mailto:, and hash anchors.
 */
export function normalizeHref(href: string | null | undefined): string {
  if (!href || typeof href !== "string") {
    return "#";
  }
  const trimmed = href.trim();
  if (!trimmed) {
    return "#";
  }
  if (
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("https://www.honeycombindia.net") || trimmed.startsWith("http://www.honeycombindia.net") || trimmed.startsWith("https://honeycombindia.net") || trimmed.startsWith("http://honeycombindia.net")) {
    try {
      const parsed = new URL(trimmed);
      // Keep direct wp-content files absolute so PDFs/videos/images download from WP directly
      if (parsed.pathname.startsWith("/wp-content/")) {
        return trimmed;
      }
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export function isExternalHref(href: string): boolean {
  return (
    href.startsWith("http://") ||
    href.startsWith("https://")
  );
}

export interface CapabilityNavItem {
  label: string;
  href: string;
  description: string;
  accentColor: string;
  iconColor: string;
  iconKey: "branding" | "retainer" | "web" | "growth" | "films";
}

export interface IndustryNavItem {
  label: string;
  href: string;
  descriptionHtml: string;
  accentColor: string;
  patternKey: "it" | "mfg" | "health" | "retail" | "lifestyle" | "fmcg";
}

export interface FooterLinkItem {
  label: string;
  href: string;
}

export const SITE_HEADER_CONFIG = {
  logoUrl: `${HONEYCOMB_ORIGIN}/wp-content/uploads/2026/11/main-logo.svg`,
  logoAlt: "Honeycomb creative agency logo.",
  logoHref: "/",
  phoneDisplay: "+91 90352 90915",
  phoneHref: "tel:+919035290915",
  emailDisplay: "vani@honeycombindia.net",
  emailHref: "mailto:vani@honeycombindia.net",
  contactCtaLabel: "Contact",
  contactCtaHref: "/contact/",
  colors: {
    activeBg: "#CEC4EA",
    activeText: "#5C489C",
    introBg: "#e9e4f5",
  },
  capabilitiesIntro: {
    eyebrow: "Capabilities",
    heading: "Our Services",
    description: "Insight-based work that brings measurable results.",
  },
  capabilities: [
    {
      label: "Branding Services",
      href: "/branding-services/",
      description: "Capturing the DNA of the Brand and its promise.",
      accentColor: "#5C489C",
      iconColor: "#FBFAF2",
      iconKey: "branding",
    },
    {
      label: "Creative Retainer Services",
      href: "/creative-retainer-services/",
      description: "Your own creative team, without the hiring.",
      accentColor: "#ed9d21",
      iconColor: "#000000",
      iconKey: "retainer",
    },
    {
      label: "Web & Digital Experience",
      href: "/web-digital-experience/",
      description: "Building UI/UX experiences that attract, engage and convert customers.",
      accentColor: "#000000",
      iconColor: "#fbfaf2",
      iconKey: "web",
    },
    {
      label: "Digital Growth",
      href: "/digital-growth/",
      description: "Know what\u2019s actually driving your growth.",
      accentColor: "#e65125",
      iconColor: "#000000",
      iconKey: "growth",
    },
    {
      label: "Corporate Films",
      href: "/corporate-films/",
      description: "Show what your business does, instead of just saying it.",
      accentColor: "#878232",
      iconColor: "#000000",
      iconKey: "films",
    },
  ] as CapabilityNavItem[],
  industriesIntro: {
    eyebrow: "Industries",
    heading: "Industries we have experience in working with.",
    description: "Every industry is unique. Here\u2019s how we help yours.",
  },
  industries: [
    {
      label: "IT & Technology",
      href: "/it-technology/",
      descriptionHtml: "Stand out in a market where every <strong>IT company</strong> sounds the same",
      accentColor: "#946ae8",
      patternKey: "it",
    },
    {
      label: "Manufacturing & B2B",
      href: "/manufacturing-b2b/",
      descriptionHtml: "Show buyers the quality behind your operations",
      accentColor: "#878232",
      patternKey: "mfg",
    },
    {
      label: "Healthcare",
      href: "/healthcare/",
      descriptionHtml: "Help patients find the right care without the confusion",
      accentColor: "#5c489c",
      patternKey: "health",
    },
    {
      label: "Retail",
      href: "/retail/",
      descriptionHtml: "Keep every campaign consistent from store to screen",
      accentColor: "#e65125",
      patternKey: "retail",
    },
    {
      label: "Lifestyle",
      href: "/lifestyle/",
      descriptionHtml: "A brand that matches the craft behind your products",
      accentColor: "#ed9d21",
      patternKey: "lifestyle",
    },
    {
      label: "FMCG",
      href: "/fmcg/",
      descriptionHtml: "Packaging that gets picked up on a crowded shelf",
      accentColor: "#ed9d21",
      patternKey: "fmcg",
    },
  ] as IndustryNavItem[],
  navLinks: [
    { label: "Our Work", href: "/our-work/" },
    { label: "Our Approach", href: "/our-process/" },
    { label: "Blogs", href: "/blog/" },
    { label: "About", href: "/about/" },
  ] as FooterLinkItem[],
};

export const INDUSTRY_PIXEL_MATRICES: Record<
  IndustryNavItem["patternKey"],
  number[]
> = {
  it: [
    1, 1, 1, 1, 1, 1, 1, 1,
    1, 0, 0, 0, 0, 0, 0, 1,
    1, 0, 1, 1, 0, 1, 0, 1,
    1, 0, 0, 0, 0, 0, 0, 1,
    1, 0, 1, 1, 1, 0, 0, 1,
    1, 1, 1, 1, 1, 1, 1, 1,
    0, 0, 0, 1, 1, 0, 0, 0,
    0, 1, 1, 1, 1, 1, 1, 0,
  ],
  mfg: [
    0, 0, 0, 0, 0, 0, 1, 1,
    0, 0, 0, 0, 0, 0, 1, 1,
    1, 0, 0, 1, 0, 0, 1, 1,
    1, 1, 0, 1, 1, 0, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1,
    1, 0, 1, 1, 0, 1, 0, 1,
    1, 0, 1, 1, 0, 1, 0, 1,
    1, 1, 1, 1, 1, 1, 1, 1,
  ],
  health: [
    0, 0, 1, 1, 1, 1, 0, 0,
    0, 0, 1, 0, 0, 1, 0, 0,
    1, 1, 1, 0, 0, 1, 1, 1,
    1, 0, 0, 0, 0, 0, 0, 1,
    1, 0, 0, 0, 0, 0, 0, 1,
    1, 1, 1, 0, 0, 1, 1, 1,
    0, 0, 1, 0, 0, 1, 0, 0,
    0, 0, 1, 1, 1, 1, 0, 0,
  ],
  retail: [
    0, 0, 1, 1, 1, 1, 0, 0,
    0, 1, 0, 0, 0, 0, 1, 0,
    0, 1, 0, 0, 0, 0, 1, 0,
    1, 1, 1, 1, 1, 1, 1, 1,
    1, 0, 0, 0, 0, 0, 0, 1,
    1, 0, 1, 0, 0, 1, 0, 1,
    1, 0, 0, 0, 0, 0, 0, 1,
    1, 1, 1, 1, 1, 1, 1, 1,
  ],
  lifestyle: [
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 1, 0, 0, 1, 1, 0,
    1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1,
    0, 1, 1, 1, 1, 1, 1, 0,
    0, 0, 1, 1, 1, 1, 0, 0,
    0, 0, 0, 1, 1, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
  ],
  fmcg: [
    0, 0, 0, 1, 1, 0, 0, 0,
    0, 0, 0, 1, 1, 0, 0, 0,
    0, 0, 1, 1, 1, 1, 0, 0,
    0, 1, 1, 1, 1, 1, 1, 0,
    0, 1, 0, 0, 0, 0, 1, 0,
    0, 1, 0, 0, 0, 0, 1, 0,
    0, 1, 1, 1, 1, 1, 1, 0,
    0, 1, 1, 1, 1, 1, 1, 0,
  ],
};

export const SITE_FOOTER_CONFIG = {
  logoUrl: `${HONEYCOMB_ORIGIN}/wp-content/uploads/2026/11/honeycomb-footer.webp`,
  logoAlt: "Honeycomb",
  ctaLabel: "Let\u2019s Talk",
  ctaHref: "/contact/",
  offices: [
    {
      city: "Bengaluru",
      type: "[ Head office ]",
      mapUrl: "https://maps.app.goo.gl/ErJYFeogy3LRJEjXA",
      addressLines: [
        "No. 29, 3rd Cross, Venkata Reddy Layout,",
        " 6th Block, Koramangala, Bengaluru \u2013 560 095.",
      ],
      phone: "+91 90352 90915",
      phoneHref: "tel:+919035290915",
      emails: [
        "vani@honeycombindia.net",
        "noufel@honeycombindia.net",
      ],
    },
    {
      city: "Mumbai",
      type: "[ Branch office ]",
      mapUrl: "https://maps.app.goo.gl/imNJqBDfiHybiArJ8",
      addressLines: [
        "C Wing - 8A, Ground Floor, Crystal Plaza,",
        " Behind Kailas Parbat Hotel, New Link Road,",
        " Andheri (W), Mumbai - 400 053.",
      ],
      phone: "+91 90352 90915",
      phoneHref: "tel:+919035290915",
      emails: [
        "mumbai@honeycombindia.net",
        "noufel@honeycombindia.net",
      ],
    },
  ],
  navigate: [
    { label: "Work", href: "/our-work/" },
    { label: "Our Approach", href: "/our-process/" },
    { label: "Blogs", href: "/blog/" },
    { label: "About Us", href: "/about/" },
    { label: "Contact Us", href: "/contact/" },
  ],
  services: [
    { label: "Branding Services", href: "/branding-services/" },
    { label: "Creative Retainer Services", href: "/creative-retainer-services/" },
    { label: "Web & Digital Experience", href: "/web-digital-experience/" },
    { label: "Digital Growth", href: "/digital-growth/" },
    { label: "Corporate Films", href: "/corporate-films/" },
  ],
  industries: [
    { label: "IT & Technology", href: "/it-technology/" },
    { label: "Manufacturing & B2B", href: "/manufacturing-b2b/" },
    { label: "Healthcare", href: "/healthcare/" },
    { label: "Retail", href: "/retail/" },
    { label: "Lifestyle", href: "/lifestyle/" },
    { label: "FMCG", href: "/fmcg/" },
  ],
  contactEmail: "vani@honeycombindia.net",
  contactPhone: "+91 90352 90915",
  contactAddress:
    "29, 3rd Cross Rd, Near Sony World signal, Venkappa Garden, Venkata Reddy Layout, 6th Block, Koramangala, Bengaluru, Karnataka 560095.",
  social: [
    {
      label: "Follow us on instagram",
      href: "https://www.instagram.com/honeycomb_design_and_digital/",
      iconUrl: `${HONEYCOMB_ORIGIN}/wp-content/uploads/2026/11/instagram.svg`,
      alt: "instagram",
    },
    {
      label: "Follow us on linkedIn",
      href: "https://www.linkedin.com/company/honeycomb-creative-support/",
      iconUrl: `${HONEYCOMB_ORIGIN}/wp-content/uploads/2026/11/linkedin.svg`,
      alt: "linkedIn",
    },
    {
      label: "Follow us on facebook",
      href: "https://www.facebook.com/honeycombics",
      iconUrl: `${HONEYCOMB_ORIGIN}/wp-content/uploads/2026/11/facebook.svg`,
      alt: "facebook",
    },
  ],
  whatsappUrl:
    "https://wa.me/919880501267?text=Hi%20Honeycomb%2C%20I%20would%20like%20to%20enquire%20about%20your%20services.",
  footerFormId: 19327,
  contactFormId: 19326,
  recaptchaSiteKey: "6Ld4ICcuAAAAANvLkz8_h74E8fQjd2YEX5e06qZF",
};
