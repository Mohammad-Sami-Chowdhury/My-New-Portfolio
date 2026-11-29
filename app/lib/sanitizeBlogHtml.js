const ALLOWED_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "p", "ul", "ol", "li", "blockquote", "strong", "em", "u", "s", "del", "code", "pre", "a", "img", "br", "hr"]);

function getAttribute(attrs, name) {
  const escaped = name.replace(/[.*+?^\x24{}()|[\]\\]/g, "\\$&");
  const match = attrs.match(new RegExp("\\b" + escaped + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i"));
  return match?.[1] || match?.[2] || match?.[3] || "";
}

function safeHref(value) {
  if (typeof value !== "string") return null;
  const href = value.trim();
  if (!href || /[\\\\\u0000-\u001f]/.test(href) || href.startsWith("//")) return null;
  if (href.startsWith("#")) return href;
  if (href.startsWith("/") && !href.startsWith("/\\") && !href.startsWith("///")) return href;
  if (!/^(https?:\\/\\/|mailto:)/i.test(href)) return null;
  try {
    const url = new URL(href);
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? href : null;
  } catch {
    return null;
  }
}

function safeImageSrc(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com" ? value : null;
  } catch {
    return null;
  }
}

function escapeAttribute(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

export function sanitizeBlogHtml(input) {
  if (typeof input !== "string") return "";
  return input
    .slice(0, 120000)
    .replace(/<!--[\\s\\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|video|audio)\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|video|audio)\\b[^>]*\\/?\\s*>/gi, "")
    .replace(/<(\\/?)([a-z][a-z0-9]*)\\b([^>]*)>/gi, (match, closing, rawTag, attrs) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (closing) return ["img", "br", "hr"].includes(tag) ? "" : "</" + tag + ">";
      if (tag === "a") {
        const href = safeHref(getAttribute(attrs, "href"));
        return href ? '<a href="' + escapeAttribute(href) + '" rel="nofollow noopener noreferrer">' : "<a>";
      }
      if (tag === "img") {
        const src = safeImageSrc(getAttribute(attrs, "src"));
        if (!src) return "";
        const alt = escapeAttribute(getAttribute(attrs, "alt"));
        return '<img src="' + escapeAttribute(src) + '" alt="' + alt + '" loading="lazy" decoding="async">';
      }
      if (["br", "hr"].includes(tag)) return "<" + tag + ">";
      return "<" + tag + ">";
    });
}
