"use client";

import Link from "next/link";

export default function GlobalSegmentError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const message =
    error instanceof Error
      ? error.message
      : "An unexpected error occurred while loading content from WordPress.";

  return (
    <section className="sec">
      <div className="container wrap">
        <div
          style={{
            background: "#fff",
            border: "1px solid #f1c6c6",
            borderRadius: 20,
            padding: 32,
            maxWidth: 720,
            margin: "0 auto",
          }}
        >
          <p className="eyebrow o">Connection Error</p>
          <h1 className="h2" style={{ fontSize: "2rem", marginTop: 12 }}>
            Unable to load WordPress content
          </h1>
          <p className="lead" style={{ marginTop: 14 }}>
            {message}
          </p>
          <div className="d-flex flex-wrap gap-3" style={{ marginTop: 24 }}>
            <button type="button" onClick={() => retry()} className="btn">
              Try again
            </button>
            <Link href="/" className="btn btn-ghost">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
