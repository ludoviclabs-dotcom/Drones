import type { Metadata } from "next";
import { Scx26Experience } from "@/components/hud/scx26/Scx26Experience";
import { HudBreadcrumb } from "@/components/hud/hud-breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { hudBoardBySlug } from "@/data/hud/boards";
import { SCX26_BOARD } from "@/data/hud/scx26";
import { hudBreadcrumbLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "SCX26 — Le navire comme plateforme de drones",
  description:
    "Planche documentaire sur une reconstruction non officielle du concept SCX26 de Naval Group : les espaces qu’un navire consacre aux drones, avec ce que montre la maquette et ce qui reste à confirmer.",
  alternates: { canonical: "/hud/scx26" },
};

const EDITORIAL_LIMITS = [
  "Reconstruction non officielle : pas un plan constructeur.",
  "Aucune capacité d’emport ni dotation déduite de la maquette.",
  "Aucun scénario tactique ni animation de mission.",
  "Aucune télémétrie ni donnée connectée.",
] as const;

export default function Scx26HudPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-3 py-7 sm:px-5 sm:py-10 lg:px-7">
      <JsonLd data={hudBreadcrumbLd(hudBoardBySlug("scx26"))} />
      <HudBreadcrumb current="SCX26" />
      <header className="mb-4 border-y border-line py-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
          Planche technique · lecture documentaire
        </p>
        <h1 className="mt-2 max-w-4xl font-serif text-3xl leading-[1.05] text-ink sm:text-4xl lg:text-5xl">
          SCX26 — Le navire comme plateforme de drones
        </h1>
        <p className="mt-3 flex items-center gap-3 font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ink-dim sm:text-[11px]">
          <span className="h-2 w-2 shrink-0 bg-stamp" aria-hidden="true" />
          {SCX26_BOARD.attribution}
        </p>
        <p className="mt-3 max-w-3xl font-serif text-base leading-relaxed text-ink-dim sm:text-lg">
          Accueillir des drones oblige un navire à prévoir où les abriter, où
          les stocker et comment ces volumes s’articulent avec le reste du
          bâtiment. Cette planche situe ces espaces sur une reconstruction du
          concept SCX26 et sépare, pour chaque repère, ce que montre la maquette
          de ce qui reste à confirmer.
        </p>
      </header>

      <Scx26Experience />

      {/* Sans JavaScript, les boutons sont inertes : les fiches, présentes dans
          le HTML, sont alors toutes affichées plutôt que masquées. Tailwind
          pose `[hidden] { display: none !important }` dans sa couche `base` ;
          entre déclarations `!important`, la couche déclarée la première
          l'emporte, d'où la règle rangée dans `theme`. */}
      <noscript>
        <style>{`@layer theme{.scx26-fiche[hidden]{display:block !important}}[data-scx26-overview]{display:none !important}`}</style>
      </noscript>

      <section
        className="mt-4 border border-line bg-panel"
        aria-labelledby="scx26-scope-heading"
      >
        <div className="border-b border-line px-4 py-2.5">
          <h2
            id="scx26-scope-heading"
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint"
          >
            Cadre éditorial
          </h2>
        </div>
        <ul className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
          {EDITORIAL_LIMITS.map((limit) => (
            <li
              key={limit}
              className="flex min-h-16 items-center gap-3 px-4 py-3 font-mono text-[10px] leading-relaxed text-ink-dim"
            >
              <span className="h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden="true" />
              {limit}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
