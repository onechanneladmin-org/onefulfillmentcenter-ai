import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

// Without an incremental cache every ISR page (service pages, revalidate = 60)
// was rendered on each request (x-nextjs-cache: MISS, 1-3.5 s). Pages are now
// stored in R2 (NEXT_INC_CACHE_R2_BUCKET), kept in Cloudflare's regional cache,
// and refreshed in the background (memoryQueue -> WORKER_SELF_REFERENCE).
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "long-lived" }),
  queue: memoryQueue,
});
