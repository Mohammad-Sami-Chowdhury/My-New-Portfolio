const ALLOWED_PUSH_HOSTS = new Set([
  "fcm.googleapis.com",
  "updates.push.services.mozilla.com",
  "push.services.mozilla.com",
]);

export function isValidPushEndpoint(value) {
  if (typeof value !== "string" || value.length > 4096) return false;

  try {
    const endpoint = new URL(value);
    const hostname = endpoint.hostname.toLowerCase();
    const trustedHost =
      ALLOWED_PUSH_HOSTS.has(hostname) ||
      hostname.endsWith(".push.apple.com") ||
      hostname.endsWith(".notify.windows.com");

    return (
      endpoint.protocol === "https:" &&
      trustedHost &&
      !endpoint.username &&
      !endpoint.password &&
      (!endpoint.port || endpoint.port === "443")
    );
  } catch {
    return false;
  }
}
