import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";

interface RevalidatePayload {
  secret?: string;
  tag?: string;
  tags?: string[];
  path?: string;
  paths?: string[];
}

function isSecretValid(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuffer, expectedBuffer);
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.WORDPRESS_REVALIDATE_SECRET?.trim();
  if (!expectedSecret) {
    return Response.json(
      {
        revalidated: false,
        message: "WORDPRESS_REVALIDATE_SECRET is not configured on the server.",
      },
      { status: 500 }
    );
  }

  let body: RevalidatePayload = {};
  try {
    body = (await request.json()) as RevalidatePayload;
  } catch {
    body = {};
  }

  const providedSecret =
    request.headers.get("x-revalidate-secret")?.trim() ??
    body.secret?.trim() ??
    "";

  if (!providedSecret || !isSecretValid(providedSecret, expectedSecret)) {
    return Response.json(
      { revalidated: false, message: "Invalid revalidation secret." },
      { status: 401 }
    );
  }

  const tags = Array.from(
    new Set([
      ...(body.tag ? [body.tag] : []),
      ...(Array.isArray(body.tags) ? body.tags : []),
    ])
  ).filter((item): item is string => typeof item === "string" && item.length > 0);

  const paths = Array.from(
    new Set([
      ...(body.path ? [body.path] : []),
      ...(Array.isArray(body.paths) ? body.paths : []),
    ])
  ).filter((item): item is string => typeof item === "string" && item.length > 0);

  // Default to invalidating the top-level WordPress cache tag when no specific targets are sent.
  if (tags.length === 0 && paths.length === 0) {
    tags.push("wordpress");
  }

  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  for (const path of paths) {
    revalidatePath(path);
  }

  return Response.json({
    revalidated: true,
    tags,
    paths,
    now: Date.now(),
  });
}
