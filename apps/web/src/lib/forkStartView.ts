"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * 3DnaKlik fork: what the start page shows, the landing or the designs.
 *
 * The landing (components/ForkLanding.tsx) for every visit that comes in through / or /sl/, designs stored or not: it
 * is the site's front page, and with designs stored it leads to them ("Continue" the last one, "My designs"). The
 * designs (upstream's start page, with its backups and folders) once they are asked for, and for the rest of the tab's
 * visit:
 * - "My designs" or "Continue" on the landing, or a design started or opened there and closed again;
 * - an address with ?designs (a bookmark, the main site's link to someone's designs);
 * - an address that opens the editor (/?editor=1, the main site's "back to the editor"): closing it shows the designs;
 * - the installed app, which is someone's tool, not a visit to the website.
 *
 * START_BOOT_SCRIPT (lib/forkLanding.ts) reads the same before the first paint and marks <html data-start>: "designs"
 * and "app" are its verdict for the designs, and this store starts from it.
 */

export type StartView = "landing" | "designs";

/** sessionStorage: the designs were asked for in this tab, so a reload or a way back to / keeps them. */
export const START_VIEW_KEY = "3dnaklik.startView";

let current: StartView | null = null;
const listeners = new Set<() => void>();

function firstView(): StartView {
  if (typeof document === "undefined") return "landing";
  const start = document.documentElement.getAttribute("data-start");
  return start === "designs" || start === "app" ? "designs" : "landing";
}

export function startView(): StartView {
  return (current ??= firstView());
}

/** From now on, in this tab, the start page shows the designs. */
export function showDesigns() {
  if (startView() === "designs") return;
  current = "designs";
  try {
    sessionStorage.setItem(START_VIEW_KEY, "designs");
  } catch {
    // Without storage the designs still show; only a reload goes back to the landing.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStartView(): StartView {
  return useSyncExternalStore(subscribe, startView, () => "landing");
}

/**
 * The landing's hero leaves the page only when the start page does: a design opened from the landing (a new one, a
 * file, the last one), whose editor then closes onto the designs. Counted and checked a moment later, because React's
 * strict mode in development takes every effect down and up again at once.
 */
let landingHeroes = 0;

export function useLeavingLandingShowsDesigns(active: boolean) {
  useEffect(() => {
    if (!active) return;
    landingHeroes += 1;
    return () => {
      landingHeroes -= 1;
      setTimeout(() => {
        if (landingHeroes === 0) showDesigns();
      }, 0);
    };
  }, [active]);
}

/** For the tests: forget the view, as a new page would. */
export function resetStartViewForTests() {
  current = null;
  landingHeroes = 0;
}
