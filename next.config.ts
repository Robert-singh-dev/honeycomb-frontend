import type { NextConfig } from "next";

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

function parseWordPressUrl(): URL | null {
  const rawUrl = process.env.WORDPRESS_API_URL?.trim();
  if (!rawUrl) {
    return null;
  }

  try {
    return new URL(rawUrl);
  } catch {
    return null;
  }
}

function isLocalWordPressHost(url: URL | null): boolean {
  if (!url) {
    return false;
  }

  const host = url.hostname.toLowerCase();
  return (
    LOCAL_HOSTNAMES.has(host) ||
    host.endsWith(".local") ||
    host.endsWith(".test")
  );
}

function buildRemotePatterns(
  url: URL | null
): NonNullable<NextConfig["images"]>["remotePatterns"] {
  const patterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
    {
      protocol: "https",
      hostname: "www.honeycombindia.net",
      pathname: "/**",
    },
    {
      protocol: "https",
      hostname: "honeycombindia.net",
      pathname: "/**",
    },
    {
      protocol: "https",
      hostname: "img.youtube.com",
      pathname: "/**",
    },
    {
      protocol: "https",
      hostname: "i.ytimg.com",
      pathname: "/**",
    },
  ];

  if (url) {
    const protocol = url.protocol === "http:" ? "http" : "https";
    const exists = patterns.some(
      (p) => p.protocol === protocol && p.hostname === url.hostname
    );
    if (!exists) {
      patterns.push({
        protocol,
        hostname: url.hostname,
        port: url.port,
        pathname: "/**",
      });
    }
  }

  return patterns;
}

const wordPressUrl = parseWordPressUrl();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: false,
  images: {
    dangerouslyAllowLocalIP: isLocalWordPressHost(wordPressUrl),
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: buildRemotePatterns(wordPressUrl),
  },
};

export default nextConfig;
