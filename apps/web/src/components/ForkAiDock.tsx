"use client";

import { PanelRightClose, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { BuyCreditsLink } from "@/components/ForkAiCommon";
import type { Session } from "@/lib/forkAccount";
import { aiText, credits, type AiLang } from "@/lib/forkAiStrings";
import { markEscapeHandled } from "@/lib/escapeHandled";

/**
 * 3DnaKlik fork: the frame of the AI panel (components/ForkAiPanel.tsx), docked on the right from under the ribbon to
 * the status bar, a bottom sheet on a narrow screen. The header names it, shows the credits (a chip whose popover has
 * the breakdown and Buy credits), collapses it and closes it; the conversation scrolls between the header and the
 * footer, where the composer sits. Collapsed, only a slim tab shows; the conversation stays mounted behind it, so a
 * sign-in or a card half done keeps its state.
 *
 * The conversation is the dock's one live region (polite): what is added to it is read once. Nothing inside it is a
 * live region of its own (no status or alert roles), and what ticks there (the build's "Thinking · N s") is hidden
 * from it.
 *
 * Escape inside it closes the popover, else the dock, unless closing is held (something runs: Stop is explicit).
 */

export function ForkAiDock({ lang, session, collapsed, onCollapse, onClose, closeDisabled, tabLabel, tabName, footer, children, dockRef: givenDockRef }: {
  lang: AiLang;
  session: Session | null;
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
  onClose: () => void;
  closeDisabled: boolean;
  /** What the collapsed tab shows ("AI", "AI · Building…"). */
  tabLabel: string;
  /** The collapsed tab's accessible name, holding the words it shows ("Open Build with AI · Building…"). */
  tabName?: string;
  footer: React.ReactNode;
  children: React.ReactNode;
  /** The dock's own element, for the panel to keep the focus in it. */
  dockRef?: React.RefObject<HTMLElement | null>;
}) {
  const text = aiText(lang);
  const popoverId = useId();
  const ownDockRef = useRef<HTMLElement>(null);
  const dockRef = givenDockRef ?? ownDockRef;
  const bodyRef = useRef<HTMLDivElement>(null);
  const balanceRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const tabRef = useRef<HTMLButtonElement>(null);
  const [balanceOpen, setBalanceOpen] = useState(false);
  const showBalance = balanceOpen && session !== null && !collapsed;

  // The handlers below read the latest values without being set up again.
  const latest = useRef({ closeDisabled, onClose, showBalance });
  latest.current = { closeDisabled, onClose, showBalance };

  // Opened, the dock takes the focus, as the editor's windows do; collapsed from inside, the focus goes to the tab.
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    const active = document.activeElement;
    const ownFocus = !active || active === document.body || dock.contains(active);
    if (collapsed) {
      if (ownFocus) tabRef.current?.focus({ preventScroll: true });
      return;
    }
    if (active instanceof HTMLElement && !ownFocus) previousFocus.current = active;
    dock.focus({ preventScroll: true });
  }, [collapsed]);
  // Closed, it gives the focus back, unless the visitor has gone on to something else meanwhile.
  useEffect(
    () => () => {
      const active = document.activeElement;
      const lost = !active || active === document.body || dockRef.current?.contains(active);
      if (lost && previousFocus.current?.isConnected) previousFocus.current.focus({ preventScroll: true });
    },
    [],
  );

  useEffect(() => {
    if (collapsed) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      const dock = dockRef.current;
      if (!dock || !(event.target instanceof Node) || !dock.contains(event.target)) return;
      // The dock's own Escape: the editor does not see it (it would drop the selection or a tool).
      event.preventDefault();
      event.stopPropagation();
      markEscapeHandled(event);
      if (latest.current.showBalance) {
        setBalanceOpen(false);
        chipRef.current?.focus({ preventScroll: true });
      } else if (!latest.current.closeDisabled) {
        latest.current.onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [collapsed]);

  // A click anywhere else closes the popover.
  useEffect(() => {
    if (!showBalance) return;
    const onPointer = (event: Event) => {
      if (event.target instanceof Node && balanceRef.current?.contains(event.target)) return;
      setBalanceOpen(false);
    };
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, [showBalance]);

  // A conversation: what is added shows at the foot, while the visitor reads there (not once they scrolled up).
  const pinned = useRef(true);
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (body && pinned.current && !collapsed) body.scrollTop = body.scrollHeight;
  });

  const total = session ? credits(session.balances.free_gpu + session.balances.paid, lang) : "";
  return (
    <>
      <aside
        ref={dockRef}
        className="fork-ai-dock fork-ai-panel"
        role="complementary"
        aria-label={text.title}
        data-help-panel={text.title}
        tabIndex={-1}
        hidden={collapsed}
      >
        <header className="fork-ai-dock-head">
          <h2 className="fork-ai-dock-title">
            <span className="fork-ai-spark" aria-hidden="true">✦</span> {text.title}
          </h2>
          {session ? (
            <div className="fork-ai-balance-wrap" ref={balanceRef}>
              <button
                ref={chipRef}
                type="button"
                className="fork-ai-chip"
                aria-label={`${text.balance}: ${total}`}
                aria-expanded={showBalance}
                aria-controls={showBalance ? popoverId : undefined}
                onClick={() => setBalanceOpen((open) => !open)}
              >
                {total}
              </button>
              {showBalance ? (
                <div id={popoverId} className="fork-ai-popover">
                  <p>
                    {text.signedInAs} <span className="fork-ai-email">{session.email}</span>
                  </p>
                  <p className="fork-ai-popover-balance">{text.balanceDetail(credits(session.balances.free_gpu, lang), credits(session.balances.paid, lang))}</p>
                  <p className="fork-ai-popover-note">{text.meshPaidOnly}</p>
                  <BuyCreditsLink lang={lang} />
                </div>
              ) : null}
            </div>
          ) : null}
          <button type="button" className="fork-ai-dock-icon" aria-label={text.collapse} title={text.collapse} onClick={() => onCollapse(true)}>
            <PanelRightClose size={18} aria-hidden="true" />
          </button>
          <button type="button" className="fork-ai-dock-icon" aria-label={text.close} title={text.close} disabled={closeDisabled} onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div
          ref={bodyRef}
          className="fork-ai-dock-body top-action-body"
          aria-live="polite"
          onScroll={(event) => {
            const body = event.currentTarget;
            pinned.current = body.scrollHeight - body.scrollTop - body.clientHeight < 24;
          }}
        >
          {children}
        </div>
        {footer ? <div className="fork-ai-dock-foot top-action-body">{footer}</div> : null}
      </aside>
      {collapsed ? (
        <button ref={tabRef} type="button" className="fork-ai-dock-tab" title={text.expand} aria-label={tabName ?? text.expand} onClick={() => onCollapse(false)}>
          <span className="fork-ai-spark" aria-hidden="true">✦</span>
          <span>{tabLabel}</span>
        </button>
      ) : null}
    </>
  );
}
