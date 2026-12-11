"use client";

import { WandSparkles } from "lucide-react";
import { aiPanelEnabled, aiPanelName, OPEN_AI_EVENT } from "@/lib/forkAiConfig";
import { useLanguage } from "@/lib/useLanguage";

/**
 * 3DnaKlik fork: the toolbar's "Build with AI" button, in the title row and in the focus mode bar (which stands in for
 * the title row while focus mode is on). It only sends the event the panel listens for (ForkAiPanel.tsx), so the panel's
 * code stays in its own chunk; nothing is shown while the build has the panel switched off.
 */
export function ForkAiToolbarButton() {
  const label = aiPanelName(useLanguage());
  if (!aiPanelEnabled()) return null;
  return (
    <button
      className="action-icon-button toolbar-title-ai"
      type="button"
      aria-label={label}
      title={label}
      onClick={() => window.dispatchEvent(new Event(OPEN_AI_EVENT))}
    >
      <WandSparkles className="toolbar-search-icon" aria-hidden="true" />
    </button>
  );
}
