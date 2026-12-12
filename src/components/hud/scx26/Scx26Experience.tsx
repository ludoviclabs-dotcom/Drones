"use client";

import { useCallback, type KeyboardEvent } from "react";
import { SCX26_REPERES } from "@/data/hud/scx26";
import { Scx26Fiche } from "./Scx26Fiche";
import { Scx26RepereList } from "./Scx26RepereList";
import { Scx26Visual } from "./Scx26Visual";
import { useScx26Selection } from "./useScx26Selection";

/**
 * Planche documentaire SCX26 : visuel annoté à gauche, repères et fiche à
 * droite (visuel, repères puis fiche dans le fil de la page sous 1024 px, sans
 * panneau superposé).
 *
 * Une seule sélection, portée par l'adresse : le repère du visuel et le bouton
 * de la liste ouvrent la même fiche. Aucune dépendance à WebGL : la planche
 * est complète sans scène 3D.
 */
export function Scx26Experience() {
  const { selectedId, toggle, clear } = useScx26Selection();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") clear();
    },
    [clear],
  );

  return (
    <section
      id="scx26-experience"
      className="min-w-0"
      aria-labelledby="scx26-experience-heading"
      aria-describedby="scx26-a11y-description"
      data-scx26-repere={selectedId ?? "none"}
      onKeyDown={handleKeyDown}
    >
      <h2 id="scx26-experience-heading" className="sr-only">
        Planche documentaire interactive SCX26
      </h2>
      <p id="scx26-a11y-description" className="sr-only">
        Reconstruction non officielle. Chaque repère ouvre une fiche qui sépare
        ce que montre la maquette de ce qui reste à confirmer. Les repères se
        parcourent avec Tab, s’ouvrent ou se referment avec Entrée ou Espace ;
        Échap revient à la vue d’ensemble.
      </p>

      <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div className="min-w-0 lg:sticky lg:top-[calc(var(--site-header-offset)+0.75rem)]">
          <Scx26Visual selectedId={selectedId} onToggle={toggle} />
        </div>

        <aside
          className="min-w-0 border border-line bg-panel"
          aria-labelledby="scx26-reperes-heading"
        >
          <div className="border-b border-line px-4 py-3 lg:px-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              Lecture documentaire · visuel lié
            </p>
            <h3
              id="scx26-reperes-heading"
              className="mt-1 font-serif text-xl leading-tight text-ink"
            >
              Repères
            </h3>
          </div>

          <Scx26RepereList selectedId={selectedId} onToggle={toggle} />

          {SCX26_REPERES.map((repere) => (
            <Scx26Fiche
              key={repere.id}
              repere={repere}
              open={repere.id === selectedId}
            />
          ))}

          <p
            className="border-t border-line px-4 py-4 font-mono text-[11px] leading-relaxed text-ink-dim lg:px-5"
            hidden={selectedId !== null}
            data-scx26-overview
          >
            Vue d’ensemble. Choisir un repère, sur le visuel ou dans la liste,
            ouvre sa fiche : ce que montre la reconstruction, ce qui reste à
            confirmer, la source et la méthode.
          </p>
        </aside>
      </div>
    </section>
  );
}
