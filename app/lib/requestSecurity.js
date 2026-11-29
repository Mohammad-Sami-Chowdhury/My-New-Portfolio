/**
 * Reject cookie-authenticated mutations whose Origin does not match this request.
 * SameSite cookies remain the primary browser control; this is defence in depth.
 */
export function isSameOriginRequest(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
