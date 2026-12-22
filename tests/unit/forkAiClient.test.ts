import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BUILD_IMAGE_MAX_CHARS, downloadGenerationFile, fitPhotoForUpload, photoForBuild, pollGeneration, resolveDownloadUrl, routePicture, sendTurn, uploadPhoto, UPLOAD_MAX_BYTES } from "@/lib/forkAiClient";
import { finishBuild, readAnswer } from "@/lib/forkAiClient";
import { SLICER_BACKEND_URL } from "@/lib/forkAiConfig";
import { json } from "./forkAiSupport";

const fetchMock = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const turn = { buildId: "b", seq: 2, text: "", toolCalls: [], done: false, stopReason: "tool_use" };
const body = { seq: 1, toolResults: [] };
const bodies = () => fetchMock.mock.calls.map((call) => JSON.parse(call[1].body as string));

describe("sendTurn", () => {
  it("retries a network failure and 5xx with the same seq at 1, 2 and 4 s, then gives up", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(json({ error: "x" }, 503)).mockResolvedValueOnce(json({ error: "x" }, 502)).mockResolvedValueOnce(json(turn));
    const done = sendTurn("b", body);
    await vi.advanceTimersByTimeAsync(1000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2000);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(4000);
    expect(await done).toEqual(turn);
    expect(bodies().map((b) => b.seq)).toEqual([1, 1, 1, 1]);
    expect(fetchMock.mock.calls[0][1].credentials).toBe("include");

    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => json({ error: "bad_gateway" }, 504));
    const failing = sendTurn("b", body).catch((e) => e);
    await vi.advanceTimersByTimeAsync(7000);
    expect(await failing).toMatchObject({ code: "bad_gateway", status: 504 });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("does not retry 4xx, and throws stale_seq and build_finished as they are", async () => {
    for (const [status, code] of [[409, "stale_seq"], [409, "build_finished"], [402, "insufficient_credits"], [404, "not_found"]] as const) {
      fetchMock.mockReset();
      fetchMock.mockResolvedValueOnce(json({ error: code }, status));
      await expect(sendTurn("b", body)).rejects.toMatchObject({ code, status });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    }
  });

  it("waits 3 s and retries on 409 turn_in_progress, for 5 minutes at most", async () => {
    fetchMock.mockResolvedValueOnce(json({ error: "turn_in_progress" }, 409)).mockResolvedValueOnce(json({ error: "turn_in_progress" }, 409)).mockResolvedValueOnce(json(turn));
    const done = sendTurn("b", body);
    await vi.advanceTimersByTimeAsync(2999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await done).toEqual(turn);

    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => json({ error: "turn_in_progress" }, 409));
    const stuck = sendTurn("b", body).catch((e) => e);
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 6000);
    expect(await stuck).toMatchObject({ code: "turn_in_progress" });
    expect(fetchMock.mock.calls.length).toBeGreaterThan(90);
  });

  // Ruling 23: the main site's limiter answers a sentence, not a code, with Retry-After in seconds.
  const limited = (retryAfter?: string) => json({ error: "Too many requests. Please slow down and try again shortly." }, 429, retryAfter ? { "Retry-After": retryAfter } : {});

  it("retries a 429 that carries Retry-After (the proxy's limiter) with the same seq, after that wait", async () => {
    fetchMock.mockResolvedValueOnce(limited("7")).mockResolvedValueOnce(limited("2")).mockResolvedValueOnce(json(turn));
    const done = sendTurn("b", body);
    await vi.advanceTimersByTimeAsync(6999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1999);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(await done).toEqual(turn);
    expect(bodies().map((b) => b.seq)).toEqual([1, 1, 1]);
  });

  it("throws a 429 without Retry-After at once: the backend's hourly turn cap and daily_limit are final", async () => {
    for (const [answer, code] of [
      [json({ error: "rate_limited", resetAt: "2026-12-11T15:00:00Z" }, 429), "rate_limited"],
      [json({ error: "daily_limit" }, 429), "daily_limit"],
      [limited(), "rate_limited"],
    ] as const) {
      fetchMock.mockReset();
      fetchMock.mockResolvedValue(answer);
      const failing = sendTurn("b", body).catch((e) => e);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(await failing).toMatchObject({ code, status: 429 });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    }
  });

  it("waits out 429 and turn_in_progress in one 5-minute window, the last wait cut to what is left", async () => {
    // 3 s, then 120 s, 120 s and the 57 s left: the fifth try is at exactly 5 minutes, and the next 429 is thrown.
    fetchMock.mockResolvedValueOnce(json({ error: "turn_in_progress" }, 409)).mockImplementation(async () => limited("120"));
    const stuck = sendTurn("b", body).catch((e) => e);
    await vi.advanceTimersByTimeAsync(3000 + 120_000 + 120_000);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    await vi.advanceTimersByTimeAsync(56_999);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(await stuck).toMatchObject({ code: "rate_limited", status: 429, retryAfterMs: 120_000 });
    await vi.advanceTimersByTimeAsync(600_000);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it("an abort ends the waiting before a retry but never a request in flight", async () => {
    const controller = new AbortController();
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    const result = sendTurn("b", body, controller.signal).catch((e) => e);
    await vi.advanceTimersByTimeAsync(10);
    controller.abort();
    expect((await result).name).toBe("AbortError");
    expect(fetchMock.mock.calls[0][1].signal).toBeUndefined();
  });

  it("finishBuild sends seq and the results that ran only when there are some", async () => {
    fetchMock.mockImplementation(async () => json({ buildId: "b", status: "done", charged: true, balances: { free_gpu: 0, paid: 0 } }));
    const results = [{ toolUseId: "u1", ok: true, content: "{}" }];
    await finishBuild("b", "cancelled", { seq: 3, toolResults: results });
    await finishBuild("b", "cancelled", { seq: 3, toolResults: [] });
    await finishBuild("b", "failed");
    expect(bodies()).toEqual([{ outcome: "cancelled", seq: 3, toolResults: results }, { outcome: "cancelled" }, { outcome: "failed" }]);
  });

  it("reads the error body once", async () => {
    const response = json({ error: "x" }, 409);
    const text = vi.spyOn(response, "json");
    fetchMock.mockResolvedValueOnce(response);
    await expect(finishBuild("b", "failed")).rejects.toMatchObject({ code: "x" });
    expect(text).toHaveBeenCalledTimes(1);
  });

  it("retries finishBuild on a dropped connection, 429 or 5xx up to three times, at 1, 2 and 4 s", async () => {
    const answer = { buildId: "b", status: "cancelled", charged: false, balances: { free_gpu: 0, paid: 0 } };
    const partial = { seq: 3, toolResults: [{ toolUseId: "u1", ok: true, content: "{}" }] };
    fetchMock.mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(limited("30")).mockResolvedValueOnce(json({ error: "x" }, 500)).mockResolvedValueOnce(json(answer));
    const done = finishBuild("b", "cancelled", partial);
    await vi.advanceTimersByTimeAsync(999);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2000);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(4000);
    expect(await done).toEqual(answer);
    expect(bodies()).toEqual(Array(4).fill({ outcome: "cancelled", ...partial }));

    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => json({ error: "bad_gateway" }, 502));
    const failing = finishBuild("b", "failed").catch((e) => e);
    await vi.advanceTimersByTimeAsync(7000);
    expect(await failing).toMatchObject({ code: "bad_gateway", status: 502 });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("does not retry a 4xx finish other than 429", async () => {
    for (const [status, code] of [[404, "not_found"], [409, "build_finished"], [401, "unauthorized"]] as const) {
      fetchMock.mockReset();
      fetchMock.mockResolvedValueOnce(json({ error: code }, status));
      await expect(finishBuild("b", "failed")).rejects.toMatchObject({ code, status });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    }
  });
});

describe("readAnswer", () => {
  it("reads the limiter's 429 sentence as rate_limited, with its Retry-After in ms", async () => {
    await expect(readAnswer(json({ error: "Too many requests. Please slow down and try again shortly." }, 429, { "Retry-After": "12" }))).rejects.toMatchObject({ code: "rate_limited", status: 429, retryAfterMs: 12_000 });
    // A 429 with a code word keeps it; an unreadable Retry-After is no wait at all.
    const daily = await readAnswer(json({ error: "daily_limit" }, 429, { "Retry-After": "soon" })).catch((e) => e);
    expect(daily).toMatchObject({ code: "daily_limit", status: 429 });
    expect(daily.retryAfterMs).toBeUndefined();
    const zero = await readAnswer(json({}, 429, { "Retry-After": "0" })).catch((e) => e);
    expect(zero).toMatchObject({ code: "rate_limited" });
    expect(zero.retryAfterMs).toBeUndefined();
    // Other statuses are as they were.
    await expect(readAnswer(json({ error: "Not this" }, 400))).rejects.toMatchObject({ code: "Not this", status: 400 });
  });
});

describe("downloads", () => {
  it("resolves absolute links as they are and relative /api links on the backend", () => {
    expect(resolveDownloadUrl("https://files.example/x?sig=1")).toBe("https://files.example/x?sig=1");
    expect(resolveDownloadUrl("/api/studio/v2/files/a?sig=1")).toBe(`${SLICER_BACKEND_URL}/api/studio/v2/files/a?sig=1`);
  });

  it("posts download-url, fetches the link without cookies and names the file", async () => {
    fetchMock.mockResolvedValueOnce(json({ url: "/api/studio/v2/files/a?sig=1" }));
    const fetchFile = vi.fn(async () => new Response(new Uint8Array([1, 2, 3]), { headers: { "content-disposition": 'attachment; filename="part.stl"' } }));
    const file = await downloadGenerationFile("g1", "stl", fetchFile as unknown as typeof fetch);
    expect(file.fileName).toBe("part.stl");
    expect(file.bytes.byteLength).toBe(3);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/editor\/generations\/g1\/download-url$/);
    expect(fetchFile).toHaveBeenCalledWith(`${SLICER_BACKEND_URL}/api/studio/v2/files/a?sig=1`, { credentials: "omit" });
  });
});

describe("photo upload", () => {
  const big = new File([new Uint8Array(UPLOAD_MAX_BYTES + 10)], "big.jpg", { type: "image/jpeg" });
  it("leaves a small photo and shrinks a large one in steps to 4 MB or less", async () => {
    const small = new File([new Uint8Array(10)], "s.jpg");
    expect(await fitPhotoForUpload(small, async () => { throw new Error("no"); })).toBe(small);
    const sizes: Record<number, number> = { 2048: UPLOAD_MAX_BYTES + 5, 1600: UPLOAD_MAX_BYTES - 1 };
    const seen: number[] = [];
    const fitted = await fitPhotoForUpload(big, async (_file, px) => { seen.push(px); return new File([new Uint8Array(sizes[px] ?? 1)], "photo.jpg"); });
    expect(seen).toEqual([2048, 1600]);
    expect(fitted.size).toBeLessThanOrEqual(UPLOAD_MAX_BYTES);
  });
  it("re-encodes a build's picture at 1568 px, then smaller until its base64 fits the backend's limit", async () => {
    // base64 is 4 characters for every 3 bytes: 1,125,001 bytes are just over 1,500,000 characters.
    const sizes: Record<number, number> = { 1568: 1_125_001, 1280: 1_124_999 };
    const seen: number[] = [];
    const image = await photoForBuild(new File([new Uint8Array(3)], "d.png"), async (_file, px) => { seen.push(px); return new File([new Uint8Array(sizes[px] ?? 1)], "photo.jpg"); });
    expect(seen).toEqual([1568, 1280]);
    expect(image.mediaType).toBe("image/jpeg");
    expect(image.data.length).toBeLessThanOrEqual(BUILD_IMAGE_MAX_CHARS);
    await expect(photoForBuild(new File([new Uint8Array(3)], "d.png"), async () => new File([new Uint8Array(1_200_000)], "p.jpg"))).rejects.toMatchObject({ code: "image_too_large" });
    await expect(photoForBuild(new File([new Uint8Array(3)], "d.heic"), async () => { throw new Error("decode"); })).rejects.toMatchObject({ code: "photo_unreadable" });
  });
  it("refuses a photo that stays too large", async () => {
    await expect(fitPhotoForUpload(big, async () => new File([new Uint8Array(UPLOAD_MAX_BYTES + 1)], "p.jpg"))).rejects.toMatchObject({ code: "image_too_large" });
  });
  it("sends multipart with the cookie", async () => {
    fetchMock.mockResolvedValueOnce(json({ generationId: "g" }));
    await uploadPhoto(new File([new Uint8Array(5)], "a.jpg"), { mode: "image_to_3d" });
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/editor\/upload$/);
    expect(fetchMock.mock.calls[0][1].body).toBeInstanceOf(FormData);
    expect(fetchMock.mock.calls[0][1].credentials).toBe("include");
  });
});

describe("pollGeneration", () => {
  it("polls at the studio's cadence and gives up after three failures in a row", async () => {
    fetchMock.mockResolvedValueOnce(json({ id: "g", status: "queued" })).mockResolvedValueOnce(json({ id: "g", status: "running" })).mockResolvedValueOnce(json({ id: "g", status: "done" }));
    const updates: string[] = [];
    const done = pollGeneration("g", (g) => updates.push(g.status));
    await vi.advanceTimersByTimeAsync(2000);
    await vi.advanceTimersByTimeAsync(3000);
    expect((await done).status).toBe("done");
    expect(updates).toEqual(["queued", "running", "done"]);

    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => json({ error: "x" }, 500));
    const failing = pollGeneration("g", () => undefined).catch((e) => e);
    await vi.advanceTimersByTimeAsync(10000);
    expect(await failing).toMatchObject({ status: 500 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

describe("the router with a picture", () => {
  const encode = vi.fn(async () => new File([new Uint8Array([104, 105])], "photo.jpg", { type: "image/jpeg" }));
  const photo = new File([new Uint8Array([1])], "clip.png", { type: "image/png" });

  it("sends a small copy with the words, and takes the answer only when the backend looked at it", async () => {
    const seen = { route: "cad", reason: "A clip.", refinedPrompt: "", photo: true, measure: "How long is it, in mm?" };
    fetchMock.mockResolvedValueOnce(json(seen)).mockResolvedValueOnce(json({ route: "mesh", reason: "Words only.", refinedPrompt: "x" }));
    expect(await routePicture(photo, "", "en", encode)).toEqual(seen);
    expect(encode).toHaveBeenCalledWith(photo, 1024);
    expect(bodies()[0]).toEqual({ prompt: "", locale: "en", image: { mediaType: "image/jpeg", data: "aGk=" } });
    expect(await routePicture(photo, "my clip", "sl", encode)).toBeNull();
  });
});
