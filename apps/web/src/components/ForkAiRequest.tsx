"use client";

import { useEffect, useState } from "react";
import { BuyCreditsLink } from "@/components/ForkAiCommon";
import type { Session } from "@/lib/forkAccount";
import { affordable, choiceCost, MESH_PROMPT_MAX, SIZE_MAX, type Choice, type Prices } from "@/lib/forkAiChoices";
import { aiText, credits, privacyUrl, type AiLang } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: the AI panel before anything runs: who processes a request (the privacy line), and the card that
 * names the price of the chosen way before the click that spends it. The request itself is typed in the dock's
 * composer (ForkAiComposer.tsx), and signing in is ForkAiSignIn.tsx.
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

export function ForkAiChoiceView({ lang, options, preselected, reason, prices, session, prompts, photo, askSize = null, onConfirm, onBack }: {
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
  /** The one size to ask for with an editable part from a picture: the question, "" for the general one, null for none. */
  askSize?: string | null;
  onConfirm: (choice: Choice, size: string) => void;
  onBack: () => void;
}) {
  const text = aiText(lang);
  const meshTooLong = prompts.mesh.length > MESH_PROMPT_MAX;
  const usable = (choice: Choice) => choiceCost(choice, prices).available && !(choice === "mesh" && meshTooLong);
  const [chosen, setChosen] = useState<Choice | null>(preselected && usable(preselected) ? preselected : null);
  const [size, setSize] = useState("");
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
  // With a picture, the editable part is rebuilt from it; the picture is shown once, by its own way.
  const titles: Record<Choice, string> = { cad: photo ? text.cadDrawingTitle : text.cadTitle, mesh: text.meshTitle, photo: text.photoTitle };
  const providers: Record<Choice, string> = { cad: photo ? text.cadDrawingProvider : text.cadProvider, mesh: text.meshProvider, photo: text.photoProvider };
  const pictured: Choice = options.includes("photo") ? "photo" : "cad";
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
            {choice === pictured && photoUrl ? <img className="fork-ai-option-photo" src={photoUrl} alt={text.photoAlt} /> : null}
          </label>
        ))}
      </fieldset>
      {chosen === "cad" && askSize !== null ? (
        <label className="fork-ai-size">
          <span>
            {askSize || text.sizeLabel} <small>({text.sizeOptional})</small>
          </span>
          <input type="text" value={size} maxLength={SIZE_MAX} placeholder={text.sizePlaceholder} autoComplete="off" onChange={(event) => setSize(event.target.value)} />
          <small>{text.sizeHint}</small>
        </label>
      ) : null}
      {chosen && cost?.now !== null && cost && !enough ? (
        <p className="fork-ai-note">
          {text.notEnough}. {cost.paidOnly ? `${text.meshPaidOnly} ` : ""}
          <BuyCreditsLink lang={lang} />
        </p>
      ) : null}
      <div className="fork-ai-actions">
        <button className="icon-tag-ok" type="button" disabled={!chosen || !enough} onClick={() => chosen && onConfirm(chosen, chosen === "cad" && askSize !== null ? size : "")}>
          {chosen && cost?.now !== null && cost ? `${text.confirm[chosen]} · ${credits(cost.now, lang)}` : text.continue}
        </button>
        <button type="button" onClick={onBack}>{text.back}</button>
      </div>
    </div>
  );
}
