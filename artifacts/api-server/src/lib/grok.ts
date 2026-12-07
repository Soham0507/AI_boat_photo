const XAI_BASE_URL = "https://api.x.ai/v1";

function apiKey(): string {
  const key = process.env.XAI_API_KEY;
  if (!key) throw new Error("XAI_API_KEY environment variable is required but was not provided.");
  return key;
}

function headers() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey()}`,
  };
}

type XaiError = { code: string; message: string };

export class XaiApiError extends Error {
  code: string;
  constructor(err: XaiError) {
    super(err.message);
    this.code = err.code;
  }
}

/** Synchronous image edit: places the subject photo into a scene. Returns a hosted image URL. */
export async function editImage(photoDataUri: string, prompt: string): Promise<string> {
  const res = await fetch(`${XAI_BASE_URL}/images/edits`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "grok-imagine-image-2.0",
      prompt,
      image: { url: photoDataUri },
      deferred: false,
      response_format: "url",
    }),
  });

  const body = await res.json();
  if (!res.ok) {
    throw new XaiApiError(body.error ?? { code: "unknown", message: `xAI image edit failed with status ${res.status}` });
  }
  const url = body?.data?.[0]?.url;
  if (!url) throw new Error("xAI image edit returned no image URL");
  return url;
}

/** Starts an async image-to-video job. Returns the request_id to poll. */
export async function startVideoGeneration(photoDataUri: string, prompt: string, duration = 6): Promise<string> {
  const res = await fetch(`${XAI_BASE_URL}/videos/generations`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "grok-imagine-video-1.5",
      prompt,
      image: { url: photoDataUri },
      duration,
    }),
  });

  const body = await res.json();
  if (!res.ok) {
    throw new XaiApiError(body.error ?? { code: "unknown", message: `xAI video generation failed with status ${res.status}` });
  }
  const requestId = body?.request_id;
  if (!requestId) throw new Error("xAI video generation returned no request_id");
  return requestId;
}

export type VideoPollResult =
  | { status: "pending" }
  | { status: "done"; url: string }
  | { status: "failed" | "expired"; message?: string };

export async function pollVideo(requestId: string): Promise<VideoPollResult> {
  const res = await fetch(`${XAI_BASE_URL}/videos/${requestId}`, {
    headers: { Authorization: `Bearer ${apiKey()}` },
  });
  const body = await res.json();

  if (!res.ok) {
    throw new XaiApiError(body.error ?? { code: "unknown", message: `xAI video poll failed with status ${res.status}` });
  }

  if (body.status === "done") {
    const url = body?.video?.url;
    if (!url) return { status: "failed", message: "Video marked done but no URL was returned (moderation block?)" };
    return { status: "done", url };
  }
  if (body.status === "failed" || body.status === "expired") {
    return { status: body.status, message: body?.error?.message };
  }
  return { status: "pending" };
}
