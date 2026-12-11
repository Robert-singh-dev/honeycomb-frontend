import Link from "next/link";
import type { HTMLAttributes, ReactNode } from "react";
import { isExternalHref, normalizeHref, resolveWpAssetUrl } from "@/lib/site-config";
import type { AcfImageField, AcfLinkField, HeadingTag } from "@/types/sections";

const ALLOWED_TAGS = new Set<HeadingTag>(["h1", "h2", "h3", "h4", "h5", "h6"]);

export function safeHeadingTag(
  tag: unknown,
  fallback: HeadingTag = "h2"
): HeadingTag {
  if (typeof tag === "string") {
    const clean = tag.trim().toLowerCase() as HeadingTag;
    if (ALLOWED_TAGS.has(clean)) {
      return clean;
    }
  }
  return fallback;
}

export function DynamicHeading({
  tag = "h2",
  children,
  ...rest
}: {
  tag?: HeadingTag;
  children?: ReactNode;
} & HTMLAttributes<HTMLHeadingElement>) {
  const hasHtml = Boolean(rest.dangerouslySetInnerHTML);
  switch (tag) {
    case "h1":
      return hasHtml ? <h1 {...rest} /> : <h1 {...rest}>{children}</h1>;
    case "h3":
      return hasHtml ? <h3 {...rest} /> : <h3 {...rest}>{children}</h3>;
    case "h4":
      return hasHtml ? <h4 {...rest} /> : <h4 {...rest}>{children}</h4>;
    case "h5":
      return hasHtml ? <h5 {...rest} /> : <h5 {...rest}>{children}</h5>;
    case "h6":
      return hasHtml ? <h6 {...rest} /> : <h6 {...rest}>{children}</h6>;
    case "h2":
    default:
      return hasHtml ? <h2 {...rest} /> : <h2 {...rest}>{children}</h2>;
  }
}

export function cleanText(value: unknown, fallback = ""): string {
  if (typeof value === "string" || typeof value === "number") {
    const trimmed = String(value).trim();
    return trimmed !== "" ? trimmed : fallback;
  }
  return fallback;
}

export function fieldOrDefault(value: unknown, fallback = ""): string {
  if (value === undefined || value === null) {
    return fallback;
  }
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim();
  }
  return "";
}

export function sanitizeHexColor(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

export function sanitizeCssColorOrValue(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

export function sanitizeGradient(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!/^(linear-gradient|radial-gradient|conic-gradient)\s*\([\s\S]+\)$/i.test(trimmed)) {
    return undefined;
  }
  if (/[;<>]|url\s*\(|expression\s*\(|javascript:/i.test(trimmed)) {
    return undefined;
  }
  return trimmed;
}

export function sanitizeSectionId(value: unknown, fallback = ""): string {
  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || fallback;
}

export interface ResolvedImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export function resolveSectionImage(
  input: unknown,
  fallbackRelOrUrl = "",
  fallbackAlt = ""
): ResolvedImage | null {
  let url = "";
  let alt = fallbackAlt;
  let width: number | undefined;
  let height: number | undefined;

  if (typeof input === "string" && input.trim()) {
    url = resolveWpAssetUrl(input);
  } else if (input && typeof input === "object") {
    const obj = input as AcfImageField;
    if (obj.url) {
      url = resolveWpAssetUrl(obj.url);
    }
    if (obj.alt && String(obj.alt).trim()) {
      alt = String(obj.alt).trim();
    } else if (obj.title && String(obj.title).trim()) {
      alt = String(obj.title).trim();
    }
    width = typeof obj.width === "number" ? obj.width : undefined;
    height = typeof obj.height === "number" ? obj.height : undefined;
  }

  if (!url && fallbackRelOrUrl) {
    url = resolveWpAssetUrl(fallbackRelOrUrl);
  }

  if (!url) return null;
  return { url, alt, width, height };
}

export interface ResolvedLink {
  url: string;
  title: string;
  target: string;
  isExternal: boolean;
}

export function resolveSectionLink(
  input: unknown,
  fallbackTitle = "",
  fallbackUrl = ""
): ResolvedLink | null {
  let rawUrl = "";
  let title = fallbackTitle;
  let target = "_self";

  if (typeof input === "string" && input.trim()) {
    rawUrl = input.trim();
  } else if (input && typeof input === "object") {
    const obj = input as AcfLinkField;
    rawUrl = obj.url ? String(obj.url).trim() : "";
    if (obj.title && String(obj.title).trim()) {
      title = String(obj.title).trim();
    }
    if (obj.target && String(obj.target).trim()) {
      target = String(obj.target).trim();
    }
  }

  const finalRaw = rawUrl || fallbackUrl;
  if (!finalRaw) return null;

  const url = normalizeHref(finalRaw);
  const external = isExternalHref(url) || target === "_blank";
  return { url, title, target, isExternal: external };
}

export function nl2brHtml(text: string): string {
  return text.replace(/\r?\n/g, "<br />");
}

export function SmartLink({
  href,
  target,
  className,
  style,
  children,
  ...rest
}: {
  href: string;
  target?: string;
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
  [key: string]: unknown;
}) {
  const normalized = normalizeHref(href);
  const external = isExternalHref(normalized) || target === "_blank";
  const isSpecialScheme =
    normalized.startsWith("#") ||
    normalized.startsWith("mailto:") ||
    normalized.startsWith("tel:");

  if (external || isSpecialScheme) {
    return (
      <a
        href={normalized}
        target={target || (external ? "_blank" : undefined)}
        rel={target === "_blank" || external ? "noopener noreferrer" : undefined}
        className={className}
        style={style}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={normalized} className={className} style={style} {...rest}>
      {children}
    </Link>
  );
}
