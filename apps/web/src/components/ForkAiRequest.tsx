"use client";

import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AiBusy, BuyCreditsLink } from "@/components/ForkAiCommon";
import { signInUrl, type Session } from "@/lib/forkAccount";
import { affordable, choiceCost, ENGINES, MESH_PROMPT_MAX, PROMPT_MAX, PROMPT_MIN, type Choice, type Engine, type Prices } from "@/lib/forkAiChoices";
import { aiText, credits, privacyUrl, type AiLang } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: the AI panel before anything runs. Signed out: what it does and the way to sign in. Signed in: the
 * account line, the engine switch, the description and the photo, and the card that names the price of the chosen
 * way before the click that spends it.
 */

export function PrivacyLine({ lang }: { lang: AiLang }) {
  const text = aiText(lang);
  const href = privacyUrl(lang);
  return (
    <p className="fork-ai-privacy">
      {text.privacyBefore}
      {href ? <a className="fork-ai-link" href={href} target="_blank" rel="noopener">{text.privacyLink}</a> : null}
    </p>
  );
}

export function ForkAiSignedOut({ lang, onSignIn }: { lang: AiLang; onSignIn: () => void }) {
  const text = aiText(lang);
  return (
    <div className="fork-ai-signed-out">
      <ul className="fork-ai-pitch">
        {text.pitch.map((line) => <li key={line}>{line}</li>)}
      </ul>
      <p className="fork-ai-bonus">{text.signUpBonus}</p>
      <a className="icon-tag-ok fork-ai-primary-link" href={signInUrl(lang)} target="_blank" rel="noopener" onClick={onSignIn}>
        {text.signInOrUp}
      </a>
      <p className="fork-ai-note">{text.signInHint}</p>
      <PrivacyLine lang={lang} />
    </div>
  );
}

export function ForkAiAccount({ lang, session }: { lang: AiLang; session: Session }) {
  const text = aiText(lang);
  const { free_gpu: free, paid } = session.balances;
  return (
    <div className="fork-ai-account">
      <p className="fork-ai-muted">
        {text.signedInAs} <span className="fork-ai-email">{session.email}</span>
      </p>
      <p className="fork-ai-balance">
        <strong>{text.balance}: {credits(free + paid, lang)}</strong>
        <BuyCreditsLink lang={lang} />
      </p>
      <p className="fork-ai-muted fork-ai-small">{text.balanceDetail(credits(free, lang), credits(paid, lang))}</p>
    </div>
  );
}

export function ForkAiRequestView({ lang, engine, onEngine, prompt, onPrompt, photo, onPhoto, routing, ready, onContinue }: {
  lang: AiLang;
  engine: Engine;
  onEngine: (engine: Engine) => void;
  prompt: string;
  onPrompt: (prompt: string) => void;
  photo: File | null;
  onPhoto: (photo: File | null) => void;
  routing: boolean;
  /** The prices are in: the next step can name them. */
  ready: boolean;
  onContinue: () => void;
}) {
  const text = aiText(lang);
  const inputRef = useRef<HTMLInputElement>(null);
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
  const canContinue = ready && !routing && !meshTooLong && (photo !== null || length >= PROMPT_MIN);
  return (
    <div className="fork-ai-request">
      <fieldset className="fork-ai-engines">
        <legend>{text.engine}</legend>
        {ENGINES.map((option) => (
          <label key={option} className={`fork-ai-engine ${engine === option ? "active" : ""}`}>
            <input type="radio" name="fork-ai-engine" value={option} checked={engine === option} onChange={() => onEngine(option)} />
            <strong>{text.engines[option][0]}</strong>
            <small>{text.engines[option][1]}</small>
          </label>
        ))}
      </fieldset>
      <label className="qr-code-text fork-ai-prompt">
        <span>{text.prompt}</span>
        <textarea
          rows={4}
          value={prompt}
          maxLength={PROMPT_MAX}
          placeholder={text.placeholder}
          aria-invalid={meshTooLong}
          data-testid="fork-ai-prompt"
          onChange={(event) => onPrompt(event.currentTarget.value)}
          onKeyDown={(event) => {
            // Ctrl+Enter (Cmd+Enter) goes on, as in other prompt boxes; Enter alone is a new line.
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && canContinue) {
              event.preventDefault();
              onContinue();
            }
          }}
        />
        <small className={meshTooLong ? "qr-code-warning" : ""}>
          {meshTooLong ? text.meshPromptTooLong(MESH_PROMPT_MAX) : text.count(prompt.length, PROMPT_MAX)}
        </small>
      </label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        data-testid="fork-ai-photo"
        onChange={(event) => {
          choose(event.currentTarget.files?.[0]);
          event.currentTarget.value = "";
        }}
      />
      {photo && preview ? (
        <div className="fork-ai-photo">
          <img src={preview} alt={text.photoAlt} />
          <span>{photo.name}</span>
          <button type="button" aria-label={text.removePhoto} title={text.removePhoto} onClick={() => onPhoto(null)}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <button
          className="import-drop-zone fork-ai-drop"
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            event.stopPropagation();
            event.dataTransfer.dropEffect = "copy";
          }}
          onDrop={(event) => {
            event.preventDefault();
            event.stopPropagation();
            choose(event.dataTransfer.files[0]);
          }}
        >
          <ImagePlus size={22} aria-hidden="true" />
          <strong>{text.photoDrop}</strong>
          <span>{text.photoHint}</span>
        </button>
      )}
      {photoError ? <p className="fork-ai-error-text" role="alert">{text.photoOnlyImages}</p> : null}
      {routing ? <AiBusy>{text.routing}</AiBusy> : null}
      <button className="icon-tag-ok" type="button" disabled={!canContinue} onClick={onContinue}>
        {text.continue}
      </button>
      <PrivacyLine lang={lang} />
    </div>
  );
}

export function ForkAiChoiceView({ lang, options, preselected, reason, prices, session, prompts, photo, onConfirm, onBack }: {
  lang: AiLang;
  options: Choice[];
  preselected: Choice | null;
  /** The router's reason for its suggestion. */
  reason: string;
  prices: Prices;
  session: Session;
  /** The description each way would get. */
  prompts: { cad: string; mesh: string };
  photo: File | null;
  onConfirm: (choice: Choice) => void;
  onBack: () => void;
}) {
  const text = aiText(lang);
  const meshTooLong = prompts.mesh.length > MESH_PROMPT_MAX;
  const usable = (choice: Choice) => choiceCost(choice, prices).available && !(choice === "mesh" && meshTooLong);
  const [chosen, setChosen] = useState<Choice | null>(preselected && usable(preselected) ? preselected : null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  const cost = chosen ? choiceCost(chosen, prices) : null;
  const enough = cost && cost.now !== null ? affordable(session.balances, cost.now, cost.paidOnly) : false;
  const describe = (choice: Choice) => {
    const option = choiceCost(choice, prices);
    if (!option.available || option.now === null) return text.unavailable;
    if (choice === "mesh") return option.total !== null ? text.meshPrices(credits(option.now, lang), credits(option.total, lang)) : credits(option.now, lang);
    return credits(option.now, lang);
  };
  const titles: Record<Choice, string> = { cad: text.cadTitle, mesh: text.meshTitle, photo: text.photoTitle };
  const providers: Record<Choice, string> = { cad: text.cadProvider, mesh: text.meshProvider, photo: text.photoProvider };
  return (
    <div className="fork-ai-choice">
      <fieldset className="fork-ai-options">
        <legend className="fork-ai-heading">{options.length > 1 ? text.chooseRoute : text.confirmTitle}</legend>
        {options.map((choice) => (
          <label key={choice} className={`fork-ai-option ${chosen === choice ? "active" : ""} ${usable(choice) ? "" : "disabled"}`}>
            <input type="radio" name="fork-ai-choice" value={choice} checked={chosen === choice} disabled={!usable(choice)} onChange={() => setChosen(choice)} />
            <span className="fork-ai-option-text">
              <strong>
                {titles[choice]}
                {options.length > 1 && preselected === choice ? <span className="fork-ai-badge">{text.suggested}</span> : null}
              </strong>
              <small>{providers[choice]}</small>
              <span className="fork-ai-price">{describe(choice)}</span>
              {choice === "mesh" && meshTooLong ? <small className="qr-code-warning">{text.meshPromptTooLong(MESH_PROMPT_MAX)}</small> : null}
              {options.length > 1 && preselected === choice && reason ? <small className="fork-ai-reason">{reason}</small> : null}
            </span>
            {choice === "photo" && photoUrl ? <img className="fork-ai-option-photo" src={photoUrl} alt={text.photoAlt} /> : null}
          </label>
        ))}
      </fieldset>
      {chosen && cost?.now !== null && cost && !enough ? (
        <p className="fork-ai-note" role="status">
          {text.notEnough}. {cost.paidOnly ? `${text.meshPaidOnly} ` : ""}
          <BuyCreditsLink lang={lang} />
        </p>
      ) : null}
      <div className="fork-ai-actions">
        <button className="icon-tag-ok" type="button" disabled={!chosen || !enough} onClick={() => chosen && onConfirm(chosen)}>
          {chosen && cost?.now !== null && cost ? `${text.confirm[chosen]} · ${credits(cost.now, lang)}` : text.continue}
        </button>
        <button type="button" onClick={onBack}>{text.back}</button>
      </div>
    </div>
  );
}
