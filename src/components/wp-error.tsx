import Link from "next/link";

export function WordPressErrorCard({
  message,
  showBlogLink = true,
}: {
  message: string;
  showBlogLink?: boolean;
}) {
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
          <p className="eyebrow o">WordPress API Error</p>
          <h2 className="h2" style={{ fontSize: "1.8rem", marginTop: 12 }}>
            Unable to reach WordPress REST API
          </h2>
          <p className="lead" style={{ marginTop: 12 }}>
            {message}
          </p>
          <div className="d-flex flex-wrap gap-3" style={{ marginTop: 24 }}>
            <Link href="/" className="btn">
              Retry Home
            </Link>
            {showBlogLink && (
              <Link href="/blog/" className="btn btn-ghost">
                View Blog
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
