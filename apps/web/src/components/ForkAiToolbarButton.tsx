"use client";

import { useSyncExternalStore } from "react";
import { aiPanelEnabled, aiPanelName, OPEN_AI_EVENT } from "@/lib/forkAiConfig";
import { aiDockStore, aiFrontDoorStore } from "@/lib/forkAiHandoff";
import { useLanguage } from "@/lib/useLanguage";
import "./forkAiToolbarButton.css";

/**
 * 3DnaKlik fork: the toolbar's "✦ Build with AI" pill, in the title row and in the focus mode bar (which stands in for
 * the title row while focus mode is on); "✦ AI" where the title row is narrow (forkAiToolbarButton.css), with the full
 * name kept for screen readers. It only sends the event the panel listens for (ForkAiPanel.tsx), so the panel's code
 * stays in its own chunk; nothing is shown while the build has the panel switched off.
 *
 * On a narrow screen the title row runs past the window's edge, so the pill floats at the bottom right instead
 * (forkAiToolbarButton.css). There it gives way while another way into AI is on screen: the dock or its tab, and the
 * front door (data-ai-elsewhere). It reads only lib/forkAiHandoff.ts, which contacts nothing.
 */
export function ForkAiToolbarButton() {
  const label = aiPanelName(useLanguage());
  const dock = useSyncExternalStore(aiDockStore.subscribe, aiDockStore.get, aiDockStore.get);
  const frontDoor = useSyncExternalStore(aiFrontDoorStore.subscribe, aiFrontDoorStore.get, aiFrontDoorStore.get);
  if (!aiPanelEnabled()) return null;
  return (
    <button
      className="fork-ai-toolbar-pill"
      type="button"
      aria-label={label}
      title={label}
      data-ai-elsewhere={dock.open || frontDoor ? "" : undefined}
      onClick={() => window.dispatchEvent(new Event(OPEN_AI_EVENT))}
    >
      <span aria-hidden="true">✦</span>
      <span className="fork-ai-toolbar-pill-long">{label}</span>
      <span className="fork-ai-toolbar-pill-short" aria-hidden="true">AI</span>
    </button>
  );
}
