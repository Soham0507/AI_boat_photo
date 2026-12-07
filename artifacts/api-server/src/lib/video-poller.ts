import { pollVideo } from "./grok.ts";
import { updateGeneration } from "./store.ts";

const POLL_INTERVAL_MS = 4000;
const MAX_POLLS = 90; // ~6 minutes

export function watchVideo(generationId: string, requestId: string) {
  let polls = 0;

  const tick = async () => {
    polls += 1;
    try {
      const result = await pollVideo(requestId);
      if (result.status === "pending") {
        if (polls >= MAX_POLLS) {
          updateGeneration(generationId, { videoStatus: "failed" });
          return;
        }
        setTimeout(tick, POLL_INTERVAL_MS);
        return;
      }
      if (result.status === "done") {
        updateGeneration(generationId, { videoStatus: "ready", videoUrl: result.url });
        return;
      }
      updateGeneration(generationId, { videoStatus: "failed" });
    } catch (err) {
      console.error(`Video poll failed for generation ${generationId}:`, err);
      updateGeneration(generationId, { videoStatus: "failed" });
    }
  };

  setTimeout(tick, POLL_INTERVAL_MS);
}
