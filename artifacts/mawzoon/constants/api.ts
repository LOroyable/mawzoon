// API base URL — points to the Express API server running on Replit
export const API_BASE_URL = 'https://a8acc90b-20a1-4d29-b02a-cdee0448c1a8-00-2mtjzlkbx6u8y.pike.replit.dev/api';

/**
 * Stream a Server-Sent Events endpoint.
 * Calls onChunk for each text chunk received.
 *
 * Falls back to reading the full response text if ReadableStream is
 * unavailable (some Expo environments don't expose getReader()).
 */
export async function streamSSE(
  url: string,
  body: object,
  onChunk: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }

  // ── Try streaming first ──────────────────────────────────────────────────
  if (resp.body && typeof (resp.body as any).getReader === 'function') {
    const reader  = (resp.body as ReadableStream<Uint8Array>).getReader();
    const decoder = new TextDecoder();
    let   buf     = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.content) onChunk(data.content as string);
          if (data.done) return;
        } catch {}
      }
    }
    // flush remaining buffer
    for (const line of buf.split('\n')) {
      if (!line.startsWith('data: ')) continue;
      try {
        const data = JSON.parse(line.slice(6));
        if (data.content) onChunk(data.content as string);
      } catch {}
    }
    return;
  }

  // ── Fallback: read full text then parse SSE lines ────────────────────────
  const text = await resp.text();
  for (const line of text.split('\n')) {
    if (!line.startsWith('data: ')) continue;
    try {
      const data = JSON.parse(line.slice(6));
      if (data.content) onChunk(data.content as string);
    } catch {}
  }
}
