// API base URL — points to the Express API server running on Replit
// The API server's routes are mounted under /api
export const API_BASE_URL = 'https://a8acc90b-20a1-4d29-b02a-cdee0448c1a8-00-2mtjzlkbx6u8y.pike.replit.dev/api';

// Stream a Server-Sent Events endpoint.
// Calls onChunk for each text chunk, returns when stream ends.
export async function streamSSE(
  url: string,
  body: object,
  onChunk: (text: string) => void,
): Promise<void> {
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!resp.ok || !resp.body) {
    throw new Error(`HTTP ${resp.status}`);
  }

  const reader  = resp.body.getReader();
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
        if (data.done)    return;
      } catch {}
    }
  }
}
