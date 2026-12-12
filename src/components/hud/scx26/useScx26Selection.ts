"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  repereFromSearch,
  searchWithRepere,
  type Scx26RepereId,
} from "@/data/hud/scx26";

/**
 * Sélection de la planche SCX26, portée par l'adresse (`?repere=<id>`).
 *
 * L'adresse est la seule source de vérité : la liste, le visuel annoté et la
 * future scène 3D lisent tous cette sélection, un lien copié rouvre la même
 * fiche, et Précédent / Suivant du navigateur la suivent. Lue côté client
 * seulement : la page reste prérendue, sur sa vue d'ensemble.
 */

const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function readSelection(): Scx26RepereId | null {
  return repereFromSearch(window.location.search);
}

function readServerSelection(): Scx26RepereId | null {
  return null;
}

function writeSelection(id: Scx26RepereId | null) {
  if (readSelection() === id) return;
  const url = new URL(window.location.href);
  url.search = searchWithRepere(url.search, id);
  // `replaceState` : parcourir les repères n'empile pas d'entrées d'historique.
  // L'état courant est conservé, le routeur Next.js y range le sien.
  window.history.replaceState(window.history.state, "", url);
  for (const listener of listeners) listener();
}

export function useScx26Selection() {
  const selectedId = useSyncExternalStore(
    subscribe,
    readSelection,
    readServerSelection,
  );
  /** Ouvre la fiche du repère, ou la referme si elle est déjà ouverte. */
  const toggle = useCallback((id: Scx26RepereId) => {
    writeSelection(readSelection() === id ? null : id);
  }, []);
  const clear = useCallback(() => writeSelection(null), []);

  return { selectedId, toggle, clear };
}
