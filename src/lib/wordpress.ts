import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import type {
  AcfImageField,
  PageSection,
  WordPressAcfFields,
  YoastHeadJson,
} from "@/types/sections";

export interface WordPressRenderedField {
  rendered: string;
  protected?: boolean;
}

export interface WordPressMediaSize {
  source_url?: string;
  width?: number;
  height?: number;
}

export interface WordPressMedia {
  id: number;
  source_url: string;
  alt_text: string;
  media_details?: {
    width?: number;
    height?: number;
    sizes?: {
      large?: WordPressMediaSize;
      medium_large?: WordPressMediaSize;
      [key: string]: WordPressMediaSize | undefined;
    };
  };
}

export interface WordPressAuthor {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

export interface WordPressCategory {
  id: number;
  count: number;
  description: string;
  link: string;
  name: string;
  slug: string;
  acf?: WordPressAcfFields | unknown[];
}

export interface WordPressEmbedded {
  author?: WordPressAuthor[];
  "wp:featuredmedia"?: WordPressMedia[];
  "wp:term"?: WordPressCategory[][];
}

export interface WordPressPost {
  id: number;
  date: string;
  modified: string;
  slug: string;
  status: string;
  link: string;
  title: WordPressRenderedField;
  content: WordPressRenderedField;
  excerpt: WordPressRenderedField;
  featured_media: number;
  categories: number[];
  tags: number[];
  acf?: WordPressAcfFields | unknown[];
  yoast_head_json?: YoastHeadJson;
  _embedded?: WordPressEmbedded;
}

export interface WordPressPage {
  id: number;
  date: string;
  modified: string;
  slug: string;
  status: string;
  link: string;
  title: WordPressRenderedField;
  content: WordPressRenderedField;
  excerpt: WordPressRenderedField;
  featured_media: number;
  parent: number;
  menu_order?: number;
  acf?: WordPressAcfFields | unknown[];
  yoast_head_json?: YoastHeadJson;
  _embedded?: WordPressEmbedded;
}

export interface WordPressPortfolioItem {
  id: number;
  date: string;
  modified: string;
  slug: string;
  status: string;
  link: string;
  title: WordPressRenderedField;
  content: WordPressRenderedField;
  excerpt: WordPressRenderedField;
  featured_media: number;
  portfolio_category?: number[];
  yoast_head_json?: YoastHeadJson;
  _embedded?: WordPressEmbedded;
}

export interface FeaturedImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface GetPostsOptions {
  page?: number;
  perPage?: number;
  categories?: number[];
  search?: string;
  order?: "asc" | "desc";
  exclude?: number[];
}

export interface PaginatedPostsResult {
  posts: WordPressPost[];
  total: number;
  totalPages: number;
}

const NAMED_HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "\u2026",
  ndash: "\u2013",
  mdash: "\u2014",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
};

export function getWordPressBaseUrl(): string | null {
  const raw = process.env.WORDPRESS_API_URL?.trim();
  if (!raw) {
    return null;
  }

  return raw
    .replace(/\/+$/, "")
    .replace(/\/wp-json\/wp\/v2$/i, "")
    .replace(/\/wp-json$/i, "");
}

export function isWordPressConfigured(): boolean {
  const baseUrl = getWordPressBaseUrl();
  if (!baseUrl) {
    return false;
  }

  try {
    new URL(baseUrl);
    return true;
  } catch {
    return false;
  }
}

function buildAuthHeader(): string | undefined {
  const user = process.env.WORDPRESS_AUTH_USER?.trim();
  const password = process.env.WORDPRESS_AUTH_PASSWORD?.trim();
  if (!user || !password) {
    return undefined;
  }

  const credentials = Buffer.from(`${user}:${password}`).toString("base64");
  return `Basic ${credentials}`;
}

const ENABLE_CACHE_ENV = process.env.WORDPRESS_ENABLE_CACHE?.trim().replace(
  /^["']|["']$/g,
  ""
);
const SHOULD_USE_CACHE =
  ENABLE_CACHE_ENV === "true" ||
  (process.env.NODE_ENV === "production" && ENABLE_CACHE_ENV !== "false");

export function formatWordPressError(error: unknown): string {
  const baseUrl = getWordPressBaseUrl();
  const target = baseUrl ? ` (${baseUrl})` : "";

  if (error instanceof Error) {
    const cause = error.cause as { code?: string } | undefined;
    if (cause?.code === "ECONNREFUSED") {
      return `Connection refused by WordPress${target}. Verify that your WordPress backend is reachable.`;
    }
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return `Timed out waiting for WordPress${target}.`;
    }
    return error.message;
  }

  return `Failed to fetch data from WordPress${target}.`;
}

async function fetchJsonWithHeaders<T>(
  url: URL
): Promise<{ data: T; headers: Headers }> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  const authHeader = buildAuthHeader();
  if (authHeader) {
    headers.Authorization = authHeader;
  }

  let lastResponse: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(url.toString(), {
      headers,
      cache: SHOULD_USE_CACHE ? undefined : "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (response.ok) {
      return {
        data: (await response.json()) as T,
        headers: response.headers,
      };
    }

    lastResponse = response;
    if (
      response.status !== 429 &&
      response.status < 500
    ) {
      break;
    }

    if (attempt < 2) {
      await new Promise((resolve) =>
        setTimeout(resolve, 400 * (attempt + 1))
      );
    }
  }

  throw new Error(
    `WordPress REST API error (${lastResponse?.status ?? 500} ${
      lastResponse?.statusText ?? "Error"
    }) for ${url.pathname}`
  );
}

export function buildWpUrl(
  endpoint: string,
  query?: Record<string, string | number | boolean | undefined>
): URL {
  const baseUrl = getWordPressBaseUrl();
  if (!baseUrl) {
    throw new Error("WORDPRESS_API_URL is not configured.");
  }

  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  const url = new URL(`${baseUrl}/wp-json/wp/v2/${cleanEndpoint}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url;
}

export async function wpFetch<T>(
  endpoint: string,
  query?: Record<string, string | number | boolean | undefined>
): Promise<T> {
  const { data } = await fetchJsonWithHeaders<T>(buildWpUrl(endpoint, query));
  return data;
}

async function fetchPostsPaginatedRaw(
  perPage: number,
  page: number,
  categoriesParam: string | undefined,
  search: string | undefined,
  order: "asc" | "desc",
  excludeParam: string | undefined
): Promise<PaginatedPostsResult> {
  const url = buildWpUrl("posts", {
    _embed: true,
    per_page: perPage,
    page,
    categories: categoriesParam,
    search,
    orderby: "date",
    order,
    exclude: excludeParam,
  });

  const { data, headers } = await fetchJsonWithHeaders<WordPressPost[]>(url);
  const total = Number.parseInt(headers.get("X-WP-Total") || "0", 10) || data.length;
  const totalPages =
    Number.parseInt(headers.get("X-WP-TotalPages") || "1", 10) || 1;

  return { posts: data, total, totalPages };
}

async function fetchPostsPaginatedCached(
  perPage: number,
  page: number,
  categoriesParam: string | undefined,
  search: string | undefined,
  order: "asc" | "desc",
  excludeParam: string | undefined
): Promise<PaginatedPostsResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wordpress", "posts");

  return fetchPostsPaginatedRaw(
    perPage,
    page,
    categoriesParam,
    search,
    order,
    excludeParam
  );
}

export async function getPostsPaginated(
  options: GetPostsOptions = {}
): Promise<PaginatedPostsResult> {
  if (!isWordPressConfigured()) {
    return { posts: [], total: 0, totalPages: 0 };
  }

  const perPage = options.perPage ?? 12;
  const page = options.page ?? 1;
  const categoriesParam =
    options.categories && options.categories.length > 0
      ? options.categories.join(",")
      : undefined;
  const search = options.search?.trim() || undefined;
  const order = options.order ?? "desc";
  const excludeParam =
    options.exclude && options.exclude.length > 0
      ? options.exclude.join(",")
      : undefined;

  return SHOULD_USE_CACHE
    ? fetchPostsPaginatedCached(
        perPage,
        page,
        categoriesParam,
        search,
        order,
        excludeParam
      )
    : fetchPostsPaginatedRaw(
        perPage,
        page,
        categoriesParam,
        search,
        order,
        excludeParam
      );
}

export async function getPosts(
  options: GetPostsOptions = {}
): Promise<WordPressPost[]> {
  const { posts } = await getPostsPaginated(options);
  return posts;
}

async function fetchPostBySlugRaw(slug: string): Promise<WordPressPost | null> {
  const posts = await wpFetch<WordPressPost[]>("posts", {
    slug,
    _embed: true,
    per_page: 1,
  });

  return posts[0] ?? null;
}

async function fetchPostBySlugCached(
  slug: string
): Promise<WordPressPost | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wordpress", "posts", `post-${slug}`);

  return fetchPostBySlugRaw(slug);
}

export async function getPostBySlug(
  slug: string
): Promise<WordPressPost | null> {
  if (!isWordPressConfigured() || !slug) {
    return null;
  }

  return SHOULD_USE_CACHE
    ? fetchPostBySlugCached(slug)
    : fetchPostBySlugRaw(slug);
}

async function fetchAllPagesRaw(): Promise<WordPressPage[]> {
  return wpFetch<WordPressPage[]>("pages", {
    _embed: true,
    per_page: 100,
    orderby: "menu_order",
    order: "asc",
  });
}

async function fetchAllPagesCached(): Promise<WordPressPage[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("wordpress", "pages");

  return fetchAllPagesRaw();
}

export async function getAllPages(): Promise<WordPressPage[]> {
  if (!isWordPressConfigured()) {
    return [];
  }

  return SHOULD_USE_CACHE ? fetchAllPagesCached() : fetchAllPagesRaw();
}

async function fetchPageByIdRaw(id: number): Promise<WordPressPage | null> {
  try {
    return await wpFetch<WordPressPage>(`pages/${id}`, {
      _embed: true,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("(404 ")) {
      return null;
    }
    throw error;
  }
}

async function fetchPageByIdCached(id: number): Promise<WordPressPage | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("wordpress", "pages", `page-id-${id}`);

  return fetchPageByIdRaw(id);
}

export async function getPageById(id: number): Promise<WordPressPage | null> {
  if (!isWordPressConfigured() || !Number.isInteger(id) || id <= 0) {
    return null;
  }

  return SHOULD_USE_CACHE ? fetchPageByIdCached(id) : fetchPageByIdRaw(id);
}

async function fetchPageBySlugRaw(slug: string): Promise<WordPressPage | null> {
  const pages = await wpFetch<WordPressPage[]>("pages", {
    slug,
    _embed: true,
    per_page: 10,
  });

  return pages[0] ?? null;
}

async function fetchPageBySlugCached(
  slug: string
): Promise<WordPressPage | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("wordpress", "pages", `page-${slug}`);

  return fetchPageBySlugRaw(slug);
}

export async function getPageBySlug(
  slug: string
): Promise<WordPressPage | null> {
  if (!isWordPressConfigured() || !slug) {
    return null;
  }

  return SHOULD_USE_CACHE
    ? fetchPageBySlugCached(slug)
    : fetchPageBySlugRaw(slug);
}

function normalizeUrlPathname(urlString: string): string {
  try {
    const clean = new URL(urlString).pathname.replace(/^\/+|\/+$/g, "");
    return clean;
  } catch {
    return "";
  }
}

export async function getPageByPath(
  segments: string[] = []
): Promise<WordPressPage | null> {
  if (!isWordPressConfigured()) {
    return null;
  }

  if (segments.length === 0) {
    const homeIdRaw = process.env.WORDPRESS_HOME_PAGE_ID?.trim();
    const homeId = homeIdRaw ? Number.parseInt(homeIdRaw, 10) : 13;
    if (Number.isInteger(homeId) && homeId > 0) {
      const byId = await getPageById(homeId);
      if (byId) return byId;
    }
    const homeSlug = process.env.WORDPRESS_HOME_PAGE_SLUG?.trim() || "home";
    return getPageBySlug(homeSlug);
  }

  const targetPath = segments
    .map((s) => decodeURIComponent(s).replace(/^\/+|\/+$/g, "").toLowerCase())
    .filter(Boolean)
    .join("/");

  const pages = await getAllPages();
  const exactMatch = pages.find(
    (p) => normalizeUrlPathname(p.link).toLowerCase() === targetPath
  );
  if (exactMatch) {
    return exactMatch;
  }

  // Fallback for single-segment root lookup
  if (segments.length === 1) {
    return getPageBySlug(segments[0]);
  }

  return null;
}

async function fetchCategoriesRaw(): Promise<WordPressCategory[]> {
  return wpFetch<WordPressCategory[]>("categories", {
    per_page: 100,
    hide_empty: false,
    orderby: "name",
    order: "asc",
  });
}

async function fetchCategoriesCached(): Promise<WordPressCategory[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("wordpress", "categories");

  return fetchCategoriesRaw();
}

export async function getCategories(): Promise<WordPressCategory[]> {
  if (!isWordPressConfigured()) {
    return [];
  }

  const cats = SHOULD_USE_CACHE
    ? await fetchCategoriesCached()
    : await fetchCategoriesRaw();
  return cats.map((cat) => ({
    ...cat,
    name: decodeHtmlEntities(cat.name),
  }));
}

async function fetchPortfolioItemsRaw(): Promise<WordPressPortfolioItem[]> {
  return wpFetch<WordPressPortfolioItem[]>("portfolio", {
    per_page: 100,
    _embed: true,
  });
}

async function fetchPortfolioItemsCached(): Promise<WordPressPortfolioItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("wordpress", "portfolio");

  return fetchPortfolioItemsRaw();
}

export async function getPortfolioItems(): Promise<WordPressPortfolioItem[]> {
  if (!isWordPressConfigured()) {
    return [];
  }

  return SHOULD_USE_CACHE
    ? fetchPortfolioItemsCached()
    : fetchPortfolioItemsRaw();
}

async function fetchPortfolioItemBySlugRaw(
  slug: string
): Promise<WordPressPortfolioItem | null> {
  const items = await wpFetch<WordPressPortfolioItem[]>("portfolio", {
    slug,
    _embed: true,
    per_page: 1,
  });
  return items[0] ?? null;
}

async function fetchPortfolioItemBySlugCached(
  slug: string
): Promise<WordPressPortfolioItem | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("wordpress", "portfolio", `portfolio-${slug}`);
  return fetchPortfolioItemBySlugRaw(slug);
}

export async function getPortfolioItemBySlug(
  slug: string
): Promise<WordPressPortfolioItem | null> {
  if (!isWordPressConfigured() || !slug) {
    return null;
  }

  return SHOULD_USE_CACHE
    ? fetchPortfolioItemBySlugCached(slug)
    : fetchPortfolioItemBySlugRaw(slug);
}

async function fetchMediaByIdsRaw(ids: number[]): Promise<WordPressMedia[]> {
  if (ids.length === 0) return [];
  const results: WordPressMedia[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const items = await wpFetch<WordPressMedia[]>("media", {
      include: chunk.join(","),
      per_page: chunk.length,
      _fields: "id,source_url,alt_text,media_details",
    });
    results.push(...items);
  }
  return results;
}

async function fetchMediaByIdsCached(
  key: string,
  ids: number[]
): Promise<WordPressMedia[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("wordpress", "media", `media-batch-${key.slice(0, 120)}`);
  return fetchMediaByIdsRaw(ids);
}

export async function getMediaMapByIds(
  ids: number[]
): Promise<Record<number, WordPressMedia>> {
  const uniqueIds = Array.from(
    new Set(ids.filter((id) => Number.isInteger(id) && id > 0))
  ).sort((a, b) => a - b);

  if (!isWordPressConfigured() || uniqueIds.length === 0) {
    return {};
  }

  const items = SHOULD_USE_CACHE
    ? await fetchMediaByIdsCached(uniqueIds.join("-"), uniqueIds)
    : await fetchMediaByIdsRaw(uniqueIds);

  const map: Record<number, WordPressMedia> = {};
  for (const item of items) {
    map[item.id] = item;
  }
  return map;
}

/**
 * Recursively finds numeric attachment IDs inside section ACF objects for fields
 * that look like images/photos/logos/banners, fetches their WordPress media records
 * in one batch request, and enriches numeric IDs into `{ ID, url, alt }` objects.
 */
const IMAGE_KEY_HINT = /(?:image|img|photo|logo|banner|icon|thumbnail|avatar|pic|gallery)/i;

function collectImageIds(value: unknown, keyHint: string, out: Set<number>) {
  if (value === null || value === undefined) return;
  if (typeof value === "number") {
    if (Number.isInteger(value) && value > 0 && IMAGE_KEY_HINT.test(keyHint)) {
      out.add(value);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectImageIds(item, keyHint, out);
    }
    return;
  }
  if (typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      collectImageIds(v, k, out);
    }
  }
}

function hydrateImageObjects(
  value: unknown,
  keyHint: string,
  mediaMap: Record<number, WordPressMedia>
): unknown {
  if (typeof value === "number" && IMAGE_KEY_HINT.test(keyHint)) {
    const found = mediaMap[value];
    if (found?.source_url) {
      return {
        ID: found.id,
        id: found.id,
        url: found.source_url,
        alt: found.alt_text || "",
        width: found.media_details?.width,
        height: found.media_details?.height,
      } satisfies AcfImageField;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => hydrateImageObjects(item, keyHint, mediaMap));
  }
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      result[k] = hydrateImageObjects(v, k, mediaMap);
    }
    return result;
  }
  return value;
}

export async function enrichSectionsMedia(
  sections: PageSection[]
): Promise<PageSection[]> {
  const ids = new Set<number>();
  for (const sec of sections) {
    collectImageIds(sec, "", ids);
  }
  if (ids.size === 0) {
    return sections;
  }
  const mediaMap = await getMediaMapByIds(Array.from(ids));
  return sections.map(
    (sec) => hydrateImageObjects(sec, "", mediaMap) as PageSection
  );
}

function isFlexibleSectionArray(value: unknown): value is PageSection[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    typeof value[0] === "object" &&
    value[0] !== null &&
    "acf_fc_layout" in value[0]
  );
}

export function extractPageSections(
  acf: WordPressPost["acf"] | WordPressPage["acf"]
): PageSection[] {
  if (!acf || Array.isArray(acf) || typeof acf !== "object") {
    return [];
  }

  const fieldName =
    process.env.WORDPRESS_SECTIONS_FIELD?.trim() || "page_components";

  const configuredValue = (acf as Record<string, unknown>)[fieldName];
  if (Array.isArray(configuredValue)) {
    return configuredValue as PageSection[];
  }

  if (Array.isArray(acf.page_components)) {
    return acf.page_components;
  }

  if (Array.isArray(acf.page_sections)) {
    return acf.page_sections;
  }

  for (const fieldValue of Object.values(acf)) {
    if (isFlexibleSectionArray(fieldValue)) {
      return fieldValue;
    }
  }

  return [];
}

export function getFeaturedImage(
  item: Pick<WordPressPost | WordPressPage | WordPressPortfolioItem, "_embedded" | "title">,
  preferredSize: "full" | "large" = "full"
): FeaturedImage | null {
  const media = item._embedded?.["wp:featuredmedia"]?.[0];
  if (!media?.source_url) {
    return null;
  }

  const sizeObj =
    preferredSize === "large"
      ? media.media_details?.sizes?.large ?? media.media_details?.sizes?.medium_large
      : undefined;

  return {
    url: sizeObj?.source_url || media.source_url,
    alt: media.alt_text || stripHtml(item.title.rendered),
    width: sizeObj?.width ?? media.media_details?.width,
    height: sizeObj?.height ?? media.media_details?.height,
  };
}

export function getPostAuthor(post: WordPressPost): WordPressAuthor | null {
  return post._embedded?.author?.[0] ?? null;
}

export function getPostCategories(post: WordPressPost): WordPressCategory[] {
  const cats = post._embedded?.["wp:term"]?.[0] ?? [];
  return cats.map((cat) => ({
    ...cat,
    name: decodeHtmlEntities(cat.name),
  }));
}

export function decodeHtmlEntities(text: string): string {
  return text.replace(
    /&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g,
    (match, entity: string) => {
      if (entity.startsWith("#x") || entity.startsWith("#X")) {
        const codePoint = Number.parseInt(entity.slice(2), 16);
        return Number.isNaN(codePoint) ? match : String.fromCodePoint(codePoint);
      }
      if (entity.startsWith("#")) {
        const codePoint = Number.parseInt(entity.slice(1), 10);
        return Number.isNaN(codePoint) ? match : String.fromCodePoint(codePoint);
      }
      return NAMED_HTML_ENTITIES[entity] ?? match;
    }
  );
}

export function stripHtml(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, "")).trim();
}

export function yoastToMetadata(
  yoast: YoastHeadJson | undefined,
  fallbackTitle: string,
  fallbackDescription?: string
): Metadata {
  const cleanFallbackTitle = decodeHtmlEntities(fallbackTitle);
  const cleanFallbackDesc = fallbackDescription
    ? decodeHtmlEntities(fallbackDescription)
    : undefined;
  const title = yoast?.title ? decodeHtmlEntities(yoast.title) : cleanFallbackTitle;
  const description = yoast?.description
    ? decodeHtmlEntities(yoast.description)
    : cleanFallbackDesc;
  const ogTitle = yoast?.og_title ? decodeHtmlEntities(yoast.og_title) : title;
  const ogDescription = yoast?.og_description
    ? decodeHtmlEntities(yoast.og_description)
    : description;
  const twitterTitle = yoast?.twitter_title
    ? decodeHtmlEntities(yoast.twitter_title)
    : ogTitle;
  const twitterDescription = yoast?.twitter_description
    ? decodeHtmlEntities(yoast.twitter_description)
    : ogDescription;

  return {
    title,
    description,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      siteName: yoast?.og_site_name
        ? decodeHtmlEntities(yoast.og_site_name)
        : "Honeycomb",
      images: yoast?.og_image
        ?.filter((img) => Boolean(img.url))
        .map((img) => ({
          url: img.url!,
          width: img.width,
          height: img.height,
        })),
    },
    twitter: {
      card: "summary_large_image",
      title: twitterTitle,
      description: twitterDescription,
    },
  };
}
