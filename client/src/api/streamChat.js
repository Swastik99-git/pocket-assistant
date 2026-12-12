// Calls a streaming endpoint and reads Server-Sent Events from it.
//
// Why not the browser's built-in EventSource? It only supports GET requests,
// and we need POST (to send the message in the body). So we use fetch()
// and read the response body piece by piece ourselves.

const API_URL = import.meta.env.VITE_API_URL ?? ""; // "" = same origin (Vite proxy in dev)

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/**
 * @param {string} path      e.g. "/api/chat"
 * @param {object} body      sent as JSON
 * @param {object} options
 * @param {(event: string, data: any) => void} options.onEvent  called for each SSE message
 * @param {AbortSignal} [options.signal]  abort to stop streaming
 * @param {object} [options.headers]
 */
export async function streamChat(path, body, { onEvent, signal, headers = {} }) {
  const res = await fetch(API_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal,
  });

  // Errors before the stream starts come back as normal JSON (400, 503, ...).
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status, data.details);
  }

  // Read the body as text, chunk by chunk, as the server writes it.
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;

    // One SSE message ends with a blank line ("\n\n").
    // A network chunk may hold half a message, or several: keep leftovers in buffer.
    let end;
    while ((end = buffer.indexOf("\n\n")) !== -1) {
      const raw = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);

      let event = "message";
      let data = "";
      for (const line of raw.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data += line.slice(5).trim();
      }
      if (data) onEvent(event, JSON.parse(data));
    }
  }
}
