// One worker per request; always release it on completion, failure or timeout.
export function requestWorker(createWorker, payload, timeout = 60000) {
  return new Promise((resolve, reject) => {
    let worker, timer, finished = false;
    function finish(error, data) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker?.terminate();
      if (error) reject(error); else resolve(data);
    }
    try {
      worker = createWorker();
      worker.onmessage = ({ data }) => data.error
        ? finish(new Error(data.error)) : finish(null, data.data);
      worker.onerror = event => finish(new Error(event.message || "Terrain worker failed"));
      worker.onmessageerror = () => finish(new Error("Invalid terrain worker response"));
      timer = setTimeout(() => finish(new Error("Terrain worker timed out")), timeout);
      worker.postMessage(payload);
    } catch (error) { finish(error); }
  });
}
