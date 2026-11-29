const ALLOWED_TAGS = new Set(["h2", "h3", "p", "ul", "ol", "li", "blockquote", "strong", "em", "a"]);

function safeHref(value) {
  if (typeof value !== "string") return null;
  const href = value.trim();
  if (!href || href.startsWith("//")) return null;
  if (href.startsWith("/") || href.startsWith("#")) return href;
  try {
    const url = new URL(href);
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? href : null;
  } catch {
    return null;
  }
}

/**
 * Restrict model-generated HTML to simple semantic article markup.
 * All attributes are discarded except a validated href on links.
 */
export function sanitizeBlogHtml(input) {
  if (typeof input !== "string") return "";
  return input
    .slice(0, 120000)
    .replace(/<!--[\\s\\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|img|video|audio)\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|img|video|audio)\\b[^>]*\\/?\\s*>/gi, "")
    .replace(/<(\\/?)([a-z][a-z0-9]*)\\b([^>]*)>/gi, (match, closing, rawTag, attrs) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (closing) return `</${tag}>`;
      if (tag !== "a") return `<${tag}>`;

      const hrefMatch = attrs.match(/\\bhref\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))/i);
      const href = safeHref(hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || "");
      return href
        ? `<a href="${href.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}" rel="nofollow noopener noreferrer">`
        : "<a>";
    });
}
