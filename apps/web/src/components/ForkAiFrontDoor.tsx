"use client";

import { ImagePlus } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { ENGINES, PROMPT_MAX, PROMPT_MIN, readEngine, storeEngine, type Engine } from "@/lib/forkAiChoices";
import { aiPanelEnabled } from "@/lib/forkAiConfig";
import { aiLang, ENGINE_LABELS, ENGINE_LEGEND, FRONT_DOOR_EXAMPLES, FRONT_DOOR_TEXT, PHOTO_ONLY_IMAGES, PRIVACY, privacyUrl } from "@/lib/forkAiFrontDoorText";
import { aiDockStore, aiFrontDoorStore, hasPendingRequest, openAiPanel } from "@/lib/forkAiHandoff";
import { useLanguage } from "@/lib/useLanguage";
import "./forkAiFrontDoor.css";

/**
 * 3DnaKlik fork: the front door, drawn over the canvas of an empty design. WorkplaneViewport.tsx mounts it, in a chunk
 * of its own, wherever the build switches the AI panel on, and says whether the design is empty. It asks what to make:
 * a field, the engine switch the dock shares, a photo, Build, four examples, and a way to start empty instead.
 *
 * Once the design has a shape it never comes back for that design in this session, even when every shape is deleted
 * again (the spec's anti-goal, ruling R13): a shape latches the same per-design key as "start with an empty design".
 *
 * It stays out of manual CAD's way: only its card takes the pointer, and not even that during a drag (a file or a
 * library shape dropped on the card reaches the editor's own drop under it); it never takes the focus, its field keeps
 * its keys from the editor's shortcuts (a textarea is a typing target, lib/editorKeyTargets.ts), and it can be
 * dismissed for the design or turned off for good. It contacts nobody: Build hands the request to the dock
 * (lib/forkAiHandoff.ts), which sends it, and the dock's own code and words stay in their chunk.
 */

type Store = Pick<Storage, "getItem" | "setItem"> | null | undefined;

const DISMISSED_PREFIX = "3dnaklik.ai.frontDoor.dismissed.";
const DISMISSED_ONCE_KEY = "3dnaklik.ai.frontDoor.dismissedOnce";
const OFF_KEY = "3dnaklik.ai.frontDoor.off";

const dismissedKey = (projectId: string | null) => `${DISMISSED_PREFIX}${projectId ?? "none"}`;

function read(storage: Store, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(storage: Store, key: string, value: string): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // Without storage it is remembered while the editor stays open (the component's own state).
  }
}

/** Whether the front door is shut for this design in this session: started empty, or the design had a shape. */
export function frontDoorDismissed(session: Store, projectId: string | null): boolean {
  return read(session, dismissedKey(projectId)) === "1";
}

/** Shuts the front door for this design in this session (sessionStorage). */
export function dismissFrontDoor(session: Store, projectId: string | null): void {
  write(session, dismissedKey(projectId), "1");
}

/** "Start with an empty design" was chosen once in this browser (localStorage): from then on it offers to stay away. */
export function noteFrontDoorDismissed(local: Store): void {
  write(local, DISMISSED_ONCE_KEY, "1");
}

/** Whether it was started empty before in this browser: then it offers to stay away for good. */
export function frontDoorDismissedBefore(local: Store): boolean {
  return read(local, DISMISSED_ONCE_KEY) === "1";
}

/** Whether the visitor turned it off for good (localStorage). */
export function frontDoorOff(local: Store): boolean {
  return read(local, OFF_KEY) === "1";
}

export function turnFrontDoorOff(local: Store): void {
  write(local, OFF_KEY, "1");
}

const storage = (kind: "localStorage" | "sessionStorage"): Storage | null => {
  try {
    return window[kind];
  } catch {
    return null;
  }
};

export function ForkAiFrontDoor({ projectId, empty }: { projectId: string | null; empty: boolean }) {
  const lang = aiLang(useLanguage());
  const text = FRONT_DOOR_TEXT[lang];
  const dock = useSyncExternalStore(aiDockStore.subscribe, aiDockStore.get, aiDockStore.get);
  // A request from the landing waits in sessionStorage until the dock opens with it: the door stays shut meanwhile,
  // so it does not flash for a frame on the empty design the landing opened.
  const [landingWaits, setLandingWaits] = useState(() => hasPendingRequest(storage("sessionStorage")));
  useEffect(() => {
    if (dock.open) setLandingWaits(false);
  }, [dock.open]);
  const id = useId();
  const headingId = `${id}-heading`;
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const [prompt, setPrompt] = useState("");
  const [engine, setEngine] = useState<Engine>(() => readEngine(storage("localStorage")));
  const [photoError, setPhotoError] = useState(false);
  // What this visit decided, also where storage refuses: the designs started empty, those that had a shape, off for good.
  const [dismissed, setDismissed] = useState<readonly (string | null)[]>([]);
  const [hadShape, setHadShape] = useState<readonly (string | null)[]>([]);
  const [off, setOff] = useState(false);

  // A shape latches the door shut for this design (it renders nothing from the first render without one, below).
  useEffect(() => {
    if (empty) return;
    dismissFrontDoor(storage("sessionStorage"), projectId);
    setHadShape((list) => (list.includes(projectId) ? list : [...list, projectId]));
  }, [empty, projectId]);

  // While something is dragged the card lets it through: the editor's 3D view under it takes drops (an import, a shape
  // from the library), and over the card, with nobody taking the drop, the browser would open a dropped image or PDF in
  // place of the editor. Listened for on the window in the capture phase, so a handler that stops a drop cannot keep
  // the card see-through. A dragover sets it again (some browsers send every dragleave without its relatedTarget), and
  // the first pointer move ends it after a drag that ended unseen (a browser sends no pointer moves during a drag).
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  useEffect(() => {
    const set = (value: boolean) => {
      if (draggingRef.current === value) return;
      draggingRef.current = value;
      setDragging(value);
    };
    const start = () => set(true);
    const stop = () => set(false);
    const leave = (event: Event) => {
      if (!(event as DragEvent).relatedTarget) set(false);
    };
    const listeners: [string, (event: Event) => void][] = [
      ["dragenter", start],
      ["dragover", start],
      ["dragleave", leave],
      ["drop", stop],
      ["dragend", stop],
      ["pointermove", stop],
    ];
    for (const [type, listener] of listeners) window.addEventListener(type, listener, true);
    return () => {
      for (const [type, listener] of listeners) window.removeEventListener(type, listener, true);
    };
  }, []);

  // The dock may have changed the stored engine while it was open: the switch shows the choice they share.
  useEffect(() => {
    if (!dock.open) setEngine(readEngine(storage("localStorage")));
  }, [dock.open]);

  const session = storage("sessionStorage");
  const local = storage("localStorage");
  const shut = dismissed.includes(projectId) || hadShape.includes(projectId) || frontDoorDismissed(session, projectId);
  const shown = empty && aiPanelEnabled() && !dock.open && !landingWaits && !off && !shut && !frontDoorOff(local);
  // On a narrow screen the toolbar's pill floats over the canvas: it gives way while this is on screen.
  useEffect(() => {
    aiFrontDoorStore.set(shown);
  }, [shown]);
  useEffect(() => () => aiFrontDoorStore.set(false), []);
  if (!shown) return null;

  const ready = prompt.trim().length >= PROMPT_MIN;
  const build = () => {
    if (ready) openAiPanel({ prompt, engine });
  };
  const chooseEngine = (next: Engine) => {
    setEngine(next);
    storeEngine(local, next);
  };
  const choosePhoto = (file: File | undefined) => {
    if (!file) return;
    const image = file.type.startsWith("image/");
    setPhotoError(!image);
    if (image) openAiPanel({ prompt, engine, photo: file });
  };
  const startEmpty = () => {
    dismissFrontDoor(session, projectId);
    noteFrontDoorDismissed(local);
    setDismissed((list) => [...list, projectId]);
  };
  const turnOff = () => {
    turnFrontDoorOff(local);
    setOff(true);
  };
  const href = privacyUrl(lang);

  return (
    <div className="fork-ai-front-door">
      <section className={`fork-ai-front-door-card${dragging ? " fork-ai-front-door-drag-through" : ""}`} aria-labelledby={headingId}>
        <h2 id={headingId} className="fork-ai-front-door-heading">{text.heading}</h2>
        <p className="fork-ai-front-door-subtitle">{text.subtitle}</p>
        <form
          className="fork-ai-front-door-composer"
          onSubmit={(event) => {
            event.preventDefault();
            build();
          }}
        >
          <textarea
            ref={promptRef}
            rows={2}
            value={prompt}
            maxLength={PROMPT_MAX}
            placeholder={text.placeholder}
            aria-labelledby={headingId}
            onChange={(event) => setPrompt(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              // A word still being composed (Japanese, Chinese, Korean input): Enter picks it, it does not send.
              if (event.nativeEvent.isComposing || event.keyCode === 229) return;
              // Shift+Enter is a new line; Ctrl+Enter (Cmd+Enter) sends like Enter.
              if (event.shiftKey && !event.ctrlKey && !event.metaKey) return;
              event.preventDefault();
              build();
            }}
          />
          {photoError ? <p className="fork-ai-front-door-error" role="alert">{PHOTO_ONLY_IMAGES[lang]}</p> : null}
          <div className="fork-ai-front-door-row">
            <fieldset
              className="fork-ai-front-door-engines"
              role="radiogroup"
              // Enter on a radio would submit the form implicitly, as a click on Build: it does nothing here.
              onKeyDown={(event) => {
                if (event.key === "Enter") event.preventDefault();
              }}
            >
              <legend className="visually-hidden">{ENGINE_LEGEND[lang]}</legend>
              {ENGINES.map((option) => (
                <label key={option} className={`fork-ai-front-door-engine ${engine === option ? "active" : ""}`}>
                  <input type="radio" name={`${id}-engine`} value={option} checked={engine === option} onChange={() => chooseEngine(option)} />
                  <span>{ENGINE_LABELS[lang][option]}</span>
                </label>
              ))}
            </fieldset>
            <input
              ref={pickerRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(event) => {
                choosePhoto(event.currentTarget.files?.[0]);
                event.currentTarget.value = "";
              }}
            />
            <button type="button" className="fork-ai-front-door-photo" onClick={() => pickerRef.current?.click()}>
              <ImagePlus size={15} aria-hidden="true" />
              <span>{text.photo}</span>
            </button>
            <button type="submit" className="fork-ai-front-door-build" disabled={!ready}>
              {text.build} <span aria-hidden="true">↵</span>
            </button>
          </div>
        </form>
        <p className="fork-ai-front-door-privacy">
          {PRIVACY[lang].before}
          {href ? <a href={href} target="_blank" rel="noopener">{PRIVACY[lang].link}</a> : null}
        </p>
        <ul className="fork-ai-front-door-chips" aria-label={text.examples}>
          {FRONT_DOOR_EXAMPLES[lang].map((example) => (
            <li key={example.label}>
              <button
                type="button"
                className="fork-ai-front-door-chip"
                onClick={() => {
                  setPrompt(example.prompt);
                  promptRef.current?.focus();
                }}
              >
                {example.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="fork-ai-front-door-skip">
          <button type="button" className="fork-ai-front-door-link" onClick={startEmpty}>{text.startEmpty}</button>
          {dismissed.length > 0 || frontDoorDismissedBefore(local) ? (
            <button type="button" className="fork-ai-front-door-link fork-ai-front-door-off" onClick={turnOff}>{text.off}</button>
          ) : null}
        </div>
      </section>
    </div>
  );
}
