const DEFAULT_MAX_BYTES = 64 * 1024;

/**
 * Read JSON with an enforced streaming byte limit.
 * Returns { ok: true, data } or { ok: false, status, error }.
 */
export async function readJsonBody(request, maxBytes = DEFAULT_MAX_BYTES) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, status: 413, error: "Request body is too large." };
  }

  if (!request.body) {
    return { ok: false, status: 400, error: "A JSON request body is required." };
  }

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413, error: "Request body is too large." };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: "Unable to read request body." };
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return { ok: false, status: 400, error: "Request body must contain valid JSON." };
  }
}

export function hasSafeJsonShape(value, { maxDepth = 24, maxNodes = 12000 } = {}) {
  let nodes = 0;
  const stack = [{ value, depth: 0 }];
  while (stack.length) {
    const current = stack.pop();
    nodes += 1;
    if (nodes > maxNodes || current.depth > maxDepth) return false;
    if (!current.value || typeof current.value !== "object") continue;
    for (const child of Object.values(current.value)) {
      if (typeof child === "function" || typeof child === "bigint" || child === undefined) return false;
      stack.push({ value: child, depth: current.depth + 1 });
    }
  }
  try {
    return new TextEncoder().encode(JSON.stringify(value)).byteLength <= 512 * 1024;
  } catch {
    return false;
  }
}
