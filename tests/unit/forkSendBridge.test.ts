import { describe, expect, it, vi } from "vitest";
import { brandText } from "@/lib/brandName";
import type { EmbedHost } from "@/lib/embedHost";
import { MESSAGES_EN } from "@/lib/messages.en";
import { MESSAGES_SL } from "@/lib/messages.sl";
import {
  SEND_BRIDGE_CONNECT_MS,
  SEND_BRIDGE_STORE_MS,
  createSendBridgeLink,
  sendBridgeFailureText,
  sendBridgeLanguage,
  sendBridgeTarget,
  type SendBridgeBrowser,
  type SendBridgeEvent,
} from "@/lib/sendBridge";

/* 3DnaKlik fork: "Send to 3DnaKlik" for the editor as a page of its own (lib/sendBridge.ts). */

const ORIGIN = "https://3dnaklik.si";
const SETTINGS = { name: "3DnaKlik", bridgeUrl: `${ORIGIN}/embed/editor-bridge`, receiveUrl: `${ORIGIN}/{lang}/tools/3d-editor/receive` };
const TARGET = sendBridgeTarget(SETTINGS)!;

type Posted = { message: Record<string, unknown>; origin: string; transfer?: Transferable[] };

/** The browser as the link uses it: frames record what they are sent, `deliver` plays a message to the editor. */
function fakeBrowser({ popups = true, lang = "sl" } = {}) {
  const listeners = new Set<(event: SendBridgeEvent) => void>();
  const frames: { url: string; window: object; posted: Posted[]; closed: boolean }[] = [];
  const timers: { ms: number; then: () => void; cancelled: boolean }[] = [];
  const opened: string[] = [];
  const went: string[] = [];
  const browser: SendBridgeBrowser = {
    listen: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    openFrame: (url) => {
      const frame = { url, window: {}, posted: [] as Posted[], closed: false };
      frames.push(frame);
      return {
        source: () => frame.window,
        post: (message, origin, transfer) => void frame.posted.push({ message: message as Record<string, unknown>, origin, transfer }),
        close: () => void (frame.closed = true),
      };
    },
    openPage: (url) => {
      opened.push(url);
      return popups;
    },
    goTo: (url) => void went.push(url),
    language: () => lang,
    wait: (ms, then) => {
      const timer = { ms, then, cancelled: false };
      timers.push(timer);
      return () => void (timer.cancelled = true);
    },
  };
  const deliver = (data: unknown, { source = frames.at(-1)?.window as unknown, origin = ORIGIN } = {}) => {
    for (const listener of [...listeners]) listener({ data, source, origin });
  };
  return { browser, listeners, frames, timers, opened, went, deliver };
}

const intro = { type: "layerling:host", version: 1, name: "3DnaKlik", accepts: ["3mf", "stl"] };
const stored = { type: "layerling:stored", version: 1 };
const model = () => new Blob([new Uint8Array(84)], { type: "model/stl" });

/** A send that has got as far as opening the bridge frame. */
async function startSend(options?: Parameters<typeof fakeBrowser>[0]) {
  const fake = fakeBrowser(options);
  const link = createSendBridgeLink(() => undefined, TARGET, fake.browser)!;
  const sending = link.send("Bracket.stl", model());
  // Rejections are asserted by each test; none may go unhandled while it sets up.
  sending.catch(() => undefined);
  await vi.waitFor(() => expect(fake.frames).toHaveLength(1));
  return { ...fake, link, sending };
}

describe("the send target from the build's settings", () => {
  it("takes the name, the bridge and the receiving page of one origin", () => {
    expect(TARGET.host).toEqual({ name: "3DnaKlik", accepts: ["stl", "3mf"] });
    expect(TARGET.bridgeUrl).toBe("https://3dnaklik.si/embed/editor-bridge");
    expect(TARGET.origin).toBe(ORIGIN);
    expect(TARGET.site).toBe("3dnaklik.si");
  });

  it("opens the Slovenian receiving page for Slovenian and the English one for every other language", () => {
    expect(TARGET.receiveUrl("sl")).toBe("https://3dnaklik.si/sl/tools/3d-editor/receive");
    expect(TARGET.receiveUrl("sl-SI")).toBe("https://3dnaklik.si/sl/tools/3d-editor/receive");
    for (const lang of ["en", "de", "sk", "zh-Hans", ""]) expect(TARGET.receiveUrl(lang)).toBe("https://3dnaklik.si/en/tools/3d-editor/receive");
    expect(sendBridgeLanguage(" SL ")).toBe("sl");
  });

  it("is none when a setting is missing, not an address, not secure, or the two pages are of different origins", () => {
    expect(sendBridgeTarget({})).toBeNull();
    for (const missing of ["name", "bridgeUrl", "receiveUrl"] as const) expect(sendBridgeTarget({ ...SETTINGS, [missing]: "" })).toBeNull();
    expect(sendBridgeTarget({ ...SETTINGS, name: "\u0000​" })).toBeNull();
    expect(sendBridgeTarget({ ...SETTINGS, bridgeUrl: "embed/editor-bridge" })).toBeNull();
    expect(sendBridgeTarget({ ...SETTINGS, bridgeUrl: "http://3dnaklik.si/embed/editor-bridge", receiveUrl: "http://3dnaklik.si/{lang}/receive" })).toBeNull();
    expect(sendBridgeTarget({ ...SETTINGS, bridgeUrl: "javascript:alert(1)" })).toBeNull();
    expect(sendBridgeTarget({ ...SETTINGS, receiveUrl: "https://evil.example/{lang}/receive" })).toBeNull();
    expect(sendBridgeTarget({ ...SETTINGS, receiveUrl: "https://www.3dnaklik.si/{lang}/receive" })).toBeNull();
  });

  it("allows http on localhost, for development", () => {
    const local = sendBridgeTarget({ name: "3DnaKlik", bridgeUrl: "http://localhost:3000/embed/editor-bridge", receiveUrl: "http://localhost:3000/{lang}/tools/3d-editor/receive" });
    expect(local?.origin).toBe("http://localhost:3000");
  });
});

describe("the send link of the unframed editor", () => {
  it("is none without a target or outside a browser", () => {
    const { browser } = fakeBrowser();
    expect(createSendBridgeLink(() => undefined, null, browser)).toBeNull();
    expect(createSendBridgeLink(() => undefined, TARGET, null)).toBeNull();
  });

  it("names the target at once and contacts the service only on a send", () => {
    const fake = fakeBrowser();
    const heard: EmbedHost[] = [];
    const link = createSendBridgeLink((host) => heard.push(host), TARGET, fake.browser)!;
    expect(heard).toEqual([TARGET.host]);
    expect(link.host()).toEqual(TARGET.host);
    expect(fake.frames).toHaveLength(0);
    expect(fake.listeners.size).toBe(0);
    expect(fake.timers).toHaveLength(0);
  });

  it("hands the file to the bridge once it is up, then opens the receiving page in a new tab", async () => {
    const send = await startSend();
    const frame = send.frames[0];
    expect(frame.url).toBe(TARGET.bridgeUrl);
    expect(frame.posted).toEqual([]);
    expect(send.timers.map((timer) => timer.ms)).toEqual([SEND_BRIDGE_CONNECT_MS]);

    send.deliver(intro);
    expect(frame.posted.map((post) => [post.message.type, post.origin])).toEqual([
      ["layerling:ready", ORIGIN],
      ["layerling:file", ORIGIN],
    ]);
    const file = frame.posted[1];
    expect(file.message).toMatchObject({ version: 1, fileName: "Bracket.stl", mediaType: "model/stl", size: 84 });
    expect(file.transfer).toEqual([file.message.data]);
    expect(send.timers[0].cancelled).toBe(true);
    expect(send.timers.map((timer) => timer.ms)).toEqual([SEND_BRIDGE_CONNECT_MS, SEND_BRIDGE_STORE_MS]);

    // The bridge repeats its introduction until it hears an answer: the file is not sent twice.
    send.deliver(intro);
    expect(frame.posted).toHaveLength(2);
    expect(send.opened).toEqual([]);

    send.deliver(stored);
    await send.sending;
    expect(send.opened).toEqual(["https://3dnaklik.si/sl/tools/3d-editor/receive"]);
    expect(send.went).toEqual([]);
    expect(frame.closed).toBe(true);
    expect(send.listeners.size).toBe(0);
    expect(send.timers.every((timer) => timer.cancelled)).toBe(true);
  });

  it("goes to the receiving page in this tab when the browser opens no new one", async () => {
    const send = await startSend({ popups: false, lang: "de" });
    send.deliver(intro);
    send.deliver(stored);
    await send.sending;
    expect(send.opened).toEqual(["https://3dnaklik.si/en/tools/3d-editor/receive"]);
    expect(send.went).toEqual(["https://3dnaklik.si/en/tools/3d-editor/receive"]);
  });

  it("listens to the bridge frame only, on the service's origin and in this protocol version", async () => {
    const send = await startSend();
    send.deliver(intro, { origin: "https://evil.example" });
    send.deliver(intro, { origin: "https://3dnaklik.si.evil.example" });
    send.deliver(intro, { source: {} });
    send.deliver(intro, { source: null });
    send.deliver({ ...intro, version: 2 });
    send.deliver("layerling:host");
    send.deliver(null);
    expect(send.frames[0].posted).toEqual([]);
    // An answer before the introduction is not one to this send.
    send.deliver(stored);
    expect(send.opened).toEqual([]);

    send.deliver(intro);
    send.deliver(stored, { origin: "https://evil.example" });
    send.deliver(stored, { source: {} });
    expect(send.opened).toEqual([]);
    send.deliver(stored);
    await send.sending;
    expect(send.opened).toHaveLength(1);
  });

  it("reports the bridge's refusal in the interface language and opens nothing", async () => {
    const cases = [
      ["too_large", "sl", "Model je večji, kot ga sprejme 3DnaKlik. Poenostavite ga ali ga razdelite na dele"],
      ["format", "en", "3DnaKlik takes STL or 3MF. Choose one of them"],
      ["storage", "en", "This browser would not keep the file for 3DnaKlik (a private window, or no room left?). Download the file and upload it at 3dnaklik.si"],
      ["invalid", "sl", "Storitev 3DnaKlik datoteke ni sprejela. Prenesite jo in jo naložite na 3dnaklik.si"],
      ["something new", "en", "3DnaKlik did not take the file. Download it and upload it at 3dnaklik.si"],
      [undefined, "fr", "3DnaKlik did not take the file. Download it and upload it at 3dnaklik.si"],
    ] as const;
    for (const [reason, lang, text] of cases) {
      const send = await startSend({ lang });
      send.deliver(intro);
      send.deliver({ type: "layerling:refused", version: 1, reason });
      await expect(send.sending).rejects.toThrow(text);
      expect(send.opened).toEqual([]);
      expect(send.went).toEqual([]);
      expect(send.frames[0].closed).toBe(true);
      expect(send.listeners.size).toBe(0);
    }
  });

  it("gives up when the bridge never comes up, or never answers, and says how to go on", async () => {
    const silent = await startSend({ lang: "en" });
    silent.timers[0].then();
    await expect(silent.sending).rejects.toThrow("3DnaKlik could not be reached. Check the internet connection, or download the file and upload it at 3dnaklik.si");
    expect(silent.frames[0].closed).toBe(true);
    expect(silent.listeners.size).toBe(0);

    const stuck = await startSend();
    stuck.deliver(intro);
    stuck.timers[1].then();
    await expect(stuck.sending).rejects.toThrow("Storitev 3DnaKlik ni dosegljiva.");
    expect(stuck.opened).toEqual([]);
  });

  it("starts each send with a frame of its own", async () => {
    const fake = fakeBrowser();
    const link = createSendBridgeLink(() => undefined, TARGET, fake.browser)!;
    for (const count of [1, 2]) {
      const sending = link.send("Bracket.3mf", model());
      await vi.waitFor(() => expect(fake.frames).toHaveLength(count));
      fake.deliver(intro);
      fake.deliver(stored);
      await sending;
    }
    expect(fake.frames.map((frame) => frame.closed)).toEqual([true, true]);
    expect(fake.frames[1].posted[1].message).toMatchObject({ fileName: "Bracket.3mf", mediaType: "model/3mf" });
    expect(fake.opened).toHaveLength(2);
  });

  it("sends nothing once disposed", async () => {
    const fake = fakeBrowser();
    const link = createSendBridgeLink(() => undefined, TARGET, fake.browser)!;
    link.dispose();
    expect(link.host()).toBeNull();
    await expect(link.send("Bracket.stl", model())).rejects.toThrow();
    expect(fake.frames).toHaveLength(0);
  });
});

describe("the wording around the send button", () => {
  it("has every failure in Slovenian and English, with the names put in", () => {
    for (const failure of ["unreachable", "too_large", "format", "storage", "invalid"] as const) {
      for (const lang of ["sl", "en"]) {
        const text = sendBridgeFailureText(failure, lang, TARGET);
        expect(text).toContain("3DnaKlik");
        expect(text).not.toMatch(/[{}]/);
      }
      expect(sendBridgeFailureText(failure, "sl", TARGET)).not.toBe(sendBridgeFailureText(failure, "en", TARGET));
    }
  });

  it("does not call the print service an app the editor is shown in", () => {
    expect(brandText("en", "export.sendToHostHint", MESSAGES_EN["export.sendToHostHint"])).toBe(
      "Hands this file to {name}: the instant quote opens with this model and shows the price of the print. Nothing is sent until you click here",
    );
    expect(brandText("sl", "export.sendToHostHint", MESSAGES_SL["export.sendToHostHint"]!)).toBe(
      "Model odpre v takojšnji ponudbi {name}, kjer vidite ceno tiska. Nič ni poslano, dokler ne kliknete tukaj",
    );
  });
});
