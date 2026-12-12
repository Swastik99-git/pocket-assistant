// Server-Sent Events (SSE): a plain HTTP response that stays open,
// and the server keeps writing small messages into it.
//
// Each message on the wire looks like:
//   event: delta
//   data: {"text":"Hel"}
//   (blank line = end of this message)

export function startSSE(res) {
  res.status(200).set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform", // don't let proxies hold the data back
    Connection: "keep-alive",
    "X-Accel-Buffering": "no", // tells some hosts' proxies not to buffer
  });
  res.flushHeaders(); // send headers now, so the browser knows the stream has begun

  return {
    send(event, data) {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    },
    end() {
      if (!res.writableEnded) res.end();
    },
  };
}
