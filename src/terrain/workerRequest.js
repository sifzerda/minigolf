// One worker per request; always release it on completion, failure or timeout.
export function requestWorker(createWorker, payload, timeout = 60000) {
  return new Promise((resolve, reject) => {
    let worker, timer, finished = false;
    function finish(error, data) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (worker) {
        worker.onmessage = worker.onerror = worker.onmessageerror = null;
        worker.terminate();
      }
      if (error) reject(error); else resolve(data);
    }
    try {
      worker = createWorker();
      worker.onmessage = ({ data }) => {
        if (!data || typeof data !== "object" || !("data" in data || "error" in data)) {
          finish(new Error("Invalid terrain worker response"));
        } else if (data.error) finish(new Error(data.error));
        else if (data.data == null) finish(new Error("Missing terrain worker data"));
        else finish(null, data.data);
      };
      worker.onerror = event => finish(new Error(event.message || "Terrain worker failed"));
      worker.onmessageerror = () => finish(new Error("Invalid terrain worker response"));
      timer = setTimeout(() => finish(new Error("Terrain worker timed out")), timeout);
      worker.postMessage(payload);
    } catch (error) { finish(error); }
  });
}
