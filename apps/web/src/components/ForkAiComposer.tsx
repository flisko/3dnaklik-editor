"use client";

import { ImagePlus, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { ENGINES, MESH_PROMPT_MAX, PROMPT_MAX, PROMPT_MIN, type Engine } from "@/lib/forkAiChoices";
import { aiText, type AiLang } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: the AI dock's composer (components/ForkAiDock.tsx), at the foot of the conversation: the description,
 * the engine switch, a photo (chosen or dropped) and Build. Enter sends, Shift+Enter is a new line, and nothing is sent
 * while an input method is still composing a word. Sending hands the request on to the card that names its price; when
 * the panel already knows that price, Send names it ("Build · 3 credits") and is the click that spends it. `onSend`
 * says how it was sent: a click on Send (or Space/Enter on the button itself), or Enter in the field, which is no
 * click on the button that names the price, so the panel takes it to the card.
 */

/** Whether a request can go: a photo, or a description of 3 to 1000 characters (400 for a sculpted shape). */
export function requestReady(prompt: string, engine: Engine, photo: File | null): boolean {
  if (photo) return true;
  const length = prompt.trim().length;
  return length >= PROMPT_MIN && length <= PROMPT_MAX && !(engine === "mesh" && length > MESH_PROMPT_MAX);
}

export function ForkAiComposer({ lang, engine, onEngine, prompt, onPrompt, photo, onPhoto, placeholder, action, price = null, disabled = false, onSend, inputRef }: {
  lang: AiLang;
  engine: Engine;
  onEngine: (engine: Engine) => void;
  prompt: string;
  onPrompt: (prompt: string) => void;
  photo: File | null;
  onPhoto: (photo: File | null) => void;
  placeholder: string;
  /** What Send starts, with the price ("Make a preview · 4 credits"); Build by default. */
  action?: string;
  /** What Send spends, named on it ("Build · 3 credits"); none by default. */
  price?: string | null;
  /** Sending waits (the router is reading the last request). */
  disabled?: boolean;
  onSend: (how: "button" | "key") => void;
  inputRef?: React.Ref<HTMLTextAreaElement>;
}) {
  const text = aiText(lang);
  const id = useId();
  const pickerRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const choose = (file: File | undefined) => {
    if (!file) return;
    const image = file.type.startsWith("image/");
    setPhotoError(!image);
    if (image) onPhoto(file);
  };
  const length = prompt.trim().length;
  const meshTooLong = !photo && engine === "mesh" && length > MESH_PROMPT_MAX;
  const canSend = !disabled && requestReady(prompt, engine, photo);
  const warningId = `${id}-warning`;

  return (
    <form
      className="fork-ai-composer"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend("button");
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      }}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        choose(event.dataTransfer?.files?.[0]);
      }}
    >
      {photo ? (
        <div className="fork-ai-attachment">
          {preview ? <img src={preview} alt={text.photoAlt} /> : null}
          <span>{photo.name}</span>
          <button type="button" aria-label={text.removePhoto} title={text.removePhoto} onClick={() => onPhoto(null)}>
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      ) : null}
      <textarea
        ref={inputRef}
        rows={2}
        value={prompt}
        maxLength={PROMPT_MAX}
        placeholder={placeholder}
        aria-label={text.prompt}
        aria-invalid={meshTooLong}
        aria-describedby={meshTooLong ? warningId : undefined}
        data-testid="fork-ai-prompt"
        onChange={(event) => onPrompt(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          // A word still being composed (Japanese, Chinese, Korean input): Enter picks it, it does not send.
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          // Shift+Enter is a new line; Ctrl+Enter (Cmd+Enter) sends like Enter.
          if (event.shiftKey && !event.ctrlKey && !event.metaKey) return;
          event.preventDefault();
          if (canSend) onSend("key");
        }}
      />
      {meshTooLong ? (
        <small id={warningId} className="fork-ai-composer-warning">{text.meshPromptTooLong(MESH_PROMPT_MAX)}</small>
      ) : prompt.length >= PROMPT_MAX - 100 ? (
        <small className="fork-ai-composer-count">{text.count(prompt.length, PROMPT_MAX)}</small>
      ) : null}
      {photoError ? <p className="fork-ai-error-text" role="alert">{text.photoOnlyImages}</p> : null}
      <div className="fork-ai-composer-row">
        <fieldset
          className="fork-ai-segments"
          // Enter on a radio would submit the form implicitly, as a click on Send: it does nothing here.
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
        >
          <legend className="visually-hidden">{text.engine}</legend>
          {ENGINES.map((option) => (
            <label key={option} className={`fork-ai-segment ${engine === option ? "active" : ""}`} title={text.engines[option][1]}>
              <input type="radio" name={`${id}-engine`} value={option} checked={engine === option} onChange={() => onEngine(option)} />
              <span>{text.engines[option][0]}</span>
            </label>
          ))}
        </fieldset>
        <input
          ref={pickerRef}
          type="file"
          accept="image/*"
          hidden
          data-testid="fork-ai-photo"
          onChange={(event) => {
            choose(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
        <button type="button" className="fork-ai-photo-button" title={text.photoHint} onClick={() => pickerRef.current?.click()}>
          <ImagePlus size={16} aria-hidden="true" />
          <span>{text.photo}</span>
        </button>
        <button type="submit" className="icon-tag-ok fork-ai-send" disabled={!canSend}>
          {price ? `${action ?? text.send} · ${price}` : text.send}
        </button>
      </div>
    </form>
  );
}
