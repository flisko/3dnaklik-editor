import { EMBED_HOST_DEFAULT_ACCEPTS, EMBED_HOST_PROTOCOL_VERSION, fileMessage, sanitizeHostName, type EmbedHost, type EmbedHostLink } from "@/lib/embedHost";

/**
 * 3DnaKlik fork: "Send to 3DnaKlik" in the export window when the editor is a page of its own, not shown inside
 * another app. Upstream's link (embedHost.ts) hands the file to the window that frames the editor. A page of its own
 * has no such window, and it should not have one: only as its own page does the editor keep folder access, the
 * install-as-app offer and offline use. So this link reaches the print service's site another way, with the messages
 * of the same protocol (docs/EMBEDDING.md) and two answers of its own:
 *
 *   1. on the user's click, a hidden frame loads the service's bridge page (NEXT_PUBLIC_SEND_BRIDGE_URL);
 *   2. bridge -> editor  { type: "layerling:host", version: 1, ... }       the bridge is up
 *      editor -> bridge  { type: "layerling:ready", version: 1 }
 *      editor -> bridge  { type: "layerling:file", version: 1, fileName, mediaType, size, data }
 *   3. the bridge keeps the file in the browser's storage of its own site and answers
 *      bridge -> editor  { type: "layerling:stored", version: 1 }
 *                    or  { type: "layerling:refused", version: 1, reason }
 *   4. the editor opens the service's receiving page (NEXT_PUBLIC_SEND_RECEIVE_URL), which takes the file from that
 *      storage: in a new tab, or in this tab when the browser will not open one.
 *
 * Both sites are the same site to the browser (tools.3dnaklik.si and 3dnaklik.si), which is why the framed bridge and
 * the receiving page share one storage. Nothing is loaded from the service and nothing leaves the editor before the
 * click; the file goes to the configured origin only, and only the bridge frame is listened to.
 */

export type SendBridgeSettings = { name?: string; bridgeUrl?: string; receiveUrl?: string };

export type SendBridgeTarget = {
  host: EmbedHost;
  bridgeUrl: string;
  /** The only origin the file is posted to and answers are taken from. */
  origin: string;
  /** The service's own name for its site in a sentence: its host name. */
  site: string;
  receiveUrl: (language: string) => string;
};

/** The service's pages come in Slovenian and English: every other interface language reads the English one. */
export function sendBridgeLanguage(htmlLang: string): "sl" | "en" {
  return /^sl\b/i.test(htmlLang.trim()) ? "sl" : "en";
}

/**
 * The target the build's settings name, or null when one is missing or wrong: then there is no button, as upstream.
 * `{lang}` in the receiving address becomes "sl" or "en". Both addresses must be https (http on localhost, for
 * development) and of one origin, as the receiving page reads what the bridge stored.
 */
export function sendBridgeTarget(settings: SendBridgeSettings): SendBridgeTarget | null {
  const name = sanitizeHostName(settings.name);
  const template = settings.receiveUrl?.trim();
  if (!name || !settings.bridgeUrl || !template) return null;
  const receiveUrl = (language: string) => template.split("{lang}").join(sendBridgeLanguage(language));
  let bridge: URL;
  let receive: URL;
  try {
    bridge = new URL(settings.bridgeUrl.trim());
    receive = new URL(receiveUrl("en"));
  } catch {
    return null;
  }
  const secure = bridge.protocol === "https:" || (bridge.protocol === "http:" && bridge.hostname === "localhost");
  if (!secure || bridge.origin !== receive.origin) return null;
  return { host: { name, accepts: EMBED_HOST_DEFAULT_ACCEPTS }, bridgeUrl: bridge.href, origin: bridge.origin, site: bridge.host, receiveUrl };
}

/** The target of this installation (apps/web/.env.production). */
export function configuredSendBridge(): SendBridgeTarget | null {
  return sendBridgeTarget({
    name: process.env.NEXT_PUBLIC_SEND_TARGET_NAME,
    bridgeUrl: process.env.NEXT_PUBLIC_SEND_BRIDGE_URL,
    receiveUrl: process.env.NEXT_PUBLIC_SEND_RECEIVE_URL,
  });
}

export type SendBridgeFailure = "unreachable" | "too_large" | "format" | "storage" | "invalid";

/** Why a send failed, in the words of the export window's other errors. Slovenian and English; the rest read English. */
const FAILURE_TEXT: Readonly<Record<"en" | "sl", Record<SendBridgeFailure, string>>> = {
  en: {
    unreachable: "{name} could not be reached. Check the internet connection, or download the file and upload it at {site}",
    too_large: "This model is larger than {name} accepts. Simplify it or split it into parts",
    format: "{name} takes STL or 3MF. Choose one of them",
    storage: "This browser would not keep the file for {name} (a private window, or no room left?). Download the file and upload it at {site}",
    invalid: "{name} did not take the file. Download it and upload it at {site}",
  },
  sl: {
    unreachable: "Storitev {name} ni dosegljiva. Preverite internetno povezavo ali pa datoteko prenesite in jo naložite na {site}",
    too_large: "Model je večji, kot ga sprejme {name}. Poenostavite ga ali ga razdelite na dele",
    format: "{name} sprejme STL ali 3MF. Izberite enega od njiju",
    storage: "Brskalnik datoteke ni shranil za {name} (zasebno okno ali poln pomnilnik?). Prenesite datoteko in jo naložite na {site}",
    invalid: "Storitev {name} datoteke ni sprejela. Prenesite jo in jo naložite na {site}",
  },
};

export function sendBridgeFailureText(failure: SendBridgeFailure, htmlLang: string, target: Pick<SendBridgeTarget, "host" | "site">): string {
  return FAILURE_TEXT[sendBridgeLanguage(htmlLang)][failure].split("{name}").join(target.host.name).split("{site}").join(target.site);
}

const FAILURES: readonly SendBridgeFailure[] = ["too_large", "format", "storage", "invalid"];

/** A message as the listener sees it. */
export type SendBridgeEvent = { data: unknown; source: unknown; origin: string };

/** The hidden frame that shows the bridge. */
export type SendBridgeFrame = {
  /** The frame's window, to tell its messages from any other's. */
  source: () => unknown;
  post: (message: unknown, origin: string, transfer?: Transferable[]) => void;
  close: () => void;
};

/** What the link does in the browser, so a test can stand in for it. */
export type SendBridgeBrowser = {
  listen: (listener: (event: SendBridgeEvent) => void) => () => void;
  openFrame: (url: string) => SendBridgeFrame;
  /** Opens the page in a new tab. False when the browser did not open one (a pop-up blocker). */
  openPage: (url: string) => boolean;
  /** Shows the page in this tab. */
  goTo: (url: string) => void;
  /** The interface language, as the page's `lang`. */
  language: () => string;
  /** Calls `then` after `ms`; the returned function cancels it. */
  wait: (ms: number, then: () => void) => () => void;
};

export function browserSendBridge(self: Window): SendBridgeBrowser {
  return {
    listen: (listener) => {
      const onMessage = (event: MessageEvent) => listener(event);
      self.addEventListener("message", onMessage);
      return () => self.removeEventListener("message", onMessage);
    },
    openFrame: (url) => {
      const frame = self.document.createElement("iframe");
      frame.setAttribute("aria-hidden", "true");
      frame.tabIndex = -1;
      // Not display:none: a frame that is laid out runs its page in every browser.
      frame.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none";
      frame.src = url;
      self.document.body.appendChild(frame);
      return {
        source: () => frame.contentWindow,
        post: (message, origin, transfer) => frame.contentWindow?.postMessage(message, origin, transfer ?? []),
        close: () => frame.remove(),
      };
    },
    openPage: (url) => Boolean(self.open(url, "_blank")),
    goTo: (url) => self.location.assign(url),
    language: () => self.document.documentElement.lang,
    wait: (ms, then) => {
      const timer = self.setTimeout(then, ms);
      return () => self.clearTimeout(timer);
    },
  };
}

/** How long the bridge page may take to load and say it is up: a slow connection, not a dead one. */
export const SEND_BRIDGE_CONNECT_MS = 20_000;
/** How long it may take to store the file once it has it. */
export const SEND_BRIDGE_STORE_MS = 30_000;

/**
 * The link the export window sends through when nothing frames the editor. `onHost` hears the target at once, so the
 * button is there from the start; the service's site is not contacted before a click. Null without a configured target.
 */
export function createSendBridgeLink(
  onHost: (host: EmbedHost) => void,
  target: SendBridgeTarget | null = configuredSendBridge(),
  browser: SendBridgeBrowser | null = typeof window === "undefined" ? null : browserSendBridge(window),
): EmbedHostLink | null {
  if (!target || !browser) return null;
  let disposed = false;

  const handOver = (message: Awaited<ReturnType<typeof fileMessage>>) =>
    new Promise<"stored" | SendBridgeFailure>((resolve) => {
      let introduced = false;
      const frame = browser.openFrame(target.bridgeUrl);
      const finish = (outcome: "stored" | SendBridgeFailure) => {
        stopListening();
        cancelTimeout();
        frame.close();
        resolve(outcome);
      };
      let cancelTimeout = browser.wait(SEND_BRIDGE_CONNECT_MS, () => finish("unreachable"));
      const stopListening = browser.listen((event) => {
        const source = frame.source();
        // Only the bridge frame, and only while it still shows the service's page.
        if (!source || event.source !== source || event.origin !== target.origin) return;
        const data = event.data as Record<string, unknown> | null;
        if (!data || typeof data !== "object" || data.version !== EMBED_HOST_PROTOCOL_VERSION) return;
        if (data.type === "layerling:host") {
          // The bridge repeats its introduction until it is answered: the file goes once.
          if (introduced) return;
          introduced = true;
          cancelTimeout();
          cancelTimeout = browser.wait(SEND_BRIDGE_STORE_MS, () => finish("unreachable"));
          frame.post({ type: "layerling:ready", version: EMBED_HOST_PROTOCOL_VERSION }, target.origin);
          frame.post(message, target.origin, [message.data]);
        } else if (introduced && data.type === "layerling:stored") {
          finish("stored");
        } else if (introduced && data.type === "layerling:refused") {
          finish(FAILURES.find((failure) => failure === data.reason) ?? "invalid");
        }
      });
    });

  onHost(target.host);
  return {
    host: () => (disposed ? null : target.host),
    send: async (fileName, blob) => {
      if (disposed) throw new Error("No app to send to");
      const outcome = await handOver(await fileMessage(fileName, blob));
      if (outcome !== "stored") throw new Error(sendBridgeFailureText(outcome, browser.language(), target));
      const page = target.receiveUrl(browser.language());
      // The click that started the export may be too long ago for the browser to allow a new tab: then this tab goes.
      // The design is saved after every change, and Back returns to it.
      if (!browser.openPage(page)) browser.goTo(page);
    },
    // Told where a design was saved in a server's store: nothing to tell the print service.
    saved: () => undefined,
    dispose: () => {
      disposed = true;
    },
  };
}
