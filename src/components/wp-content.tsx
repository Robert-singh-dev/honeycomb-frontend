export function WordPressContent({
  html,
  emptyFallback = "",
}: {
  html: string;
  emptyFallback?: string;
}) {
  const trimmed = html.trim();

  if (!trimmed) {
    if (!emptyFallback) {
      return null;
    }
    return <p>{emptyFallback}</p>;
  }

  return (
    <div
      className="entry-content"
      dangerouslySetInnerHTML={{ __html: trimmed }}
    />
  );
}
