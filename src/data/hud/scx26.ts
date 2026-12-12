/**
 * Planche « SCX26 — Le navire comme plateforme de drones ».
 *
 * Planche documentaire : la maquette sert à situer les espaces décrits, sans
 * scénario tactique ni animation de mission. Ce fichier est la source unique
 * des repères : la liste HTML, le visuel annoté et la future scène 3D lisent
 * les mêmes fiches et partagent la même sélection (`?repere=<id>`).
 *
 * Chaque fiche sépare ce que la reconstruction montre de ce qui reste à
 * confirmer. Aucune capacité d'emport, dotation ou référence n'est ajoutée ici
 * sans source publiable.
 */

/** Titre, route et vignette : entrée `scx26` de `HUD_BOARDS` (`boards.ts`). */
export const SCX26_BOARD = {
  attribution: "Concept Naval Group · Reconstruction non officielle Panoplie",
  /** Version de la maquette dont les fiches décrivent le contenu. */
  modelVersion: "Maquette du 18 novembre 2026",
} as const;

/**
 * Thèmes de lecture. Un thème s'ajoute ici avec son premier repère : la
 * planche n'affiche aucune entrée pour un thème encore vide.
 */
export const SCX26_THEMES = {
  air: "Air",
} as const;

export type Scx26Theme = keyof typeof SCX26_THEMES;

/**
 * Visuel de la planche : rendu trois-quarts arrière de la maquette Panoplie
 * (Blender, moteur Workbench, depuis `SCX26_phase5_2026-11-18.blend`), pas une
 * image de Naval Group.
 *
 * `null` retire l'image : la planche affiche alors un emplacement explicite et
 * les repères restent utilisables. Si le rendu est refait sous un autre
 * cadrage, recaler `marker` de chaque repère sur la nouvelle image.
 */
export type Scx26Visual = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const SCX26_VISUAL: Scx26Visual | null = {
  src: "/images/hud/scx26-vue-arriere.webp",
  alt: "Rendu 3D de la maquette du SCX26 vue de trois-quarts arrière : au premier plan, le pont d’envol et ses marquages, un drone à décollage vertical posé sur un spot et le tracé de l’ascenseur ; au-delà, deux îlots de superstructure séparés par une trappe de mission.",
  width: 1600,
  height: 900,
};

export const SCX26_REPERE_IDS = ["pont-hangar"] as const;

export type Scx26RepereId = (typeof SCX26_REPERE_IDS)[number];

export type Scx26Repere = {
  /** Identifiant stable : liens directs, ancres, sélection partagée. */
  id: Scx26RepereId;
  /** Numéro d'affichage ; peut changer si les repères sont réordonnés. */
  number: string;
  theme: Scx26Theme;
  /** Rubrique affichée après le thème, en surtitre de la fiche. */
  section: string;
  title: string;
  /** Libellé court, sous le nom du repère dans la liste. */
  shortLabel: string;
  intro: string;
  /** « Ce que montre la reconstruction ». */
  reconstruction: string;
  /** « Ce qui reste à confirmer » : toujours visible dans la fiche. */
  limits: string;
  /** « Source et méthode ». */
  source: string;
  /**
   * Point désigné sur le visuel, en pourcentage de sa largeur et de sa
   * hauteur : projection de la zone dans la caméra du rendu. La pastille se
   * place au-dessus, reliée par un trait, pour ne pas masquer la zone.
   */
  marker: { x: number; y: number };
  /**
   * Lien vers le visuel de référence précis de la zone. `null` tant que ce
   * visuel n'est pas disponible et publiable : pas de lien approximatif.
   */
  reference: { href: string; caption: string } | null;
};

export const SCX26_REPERES: readonly Scx26Repere[] = [
  {
    id: "pont-hangar",
    number: "01",
    theme: "air",
    section: "Architecture embarquée",
    title: "Pont et hangar",
    shortLabel:
      "Pont d’envol, hangar et ascenseur : trois éléments pour lire l’architecture arrière du concept.",
    intro:
      "Le pont d’envol, le hangar et l’ascenseur sont représentés ensemble pour situer les espaces dédiés à l’aviation embarquée. La maquette ne permet pas d’en déduire une capacité d’emport.",
    reconstruction:
      "Le pont octogonal et ses marquages servent de repères. La maquette représente également des portes de hangar et un ascenseur. Les drones à décollage vertical donnent un repère visuel : leur nombre et leur position illustrent la scène, pas une dotation annoncée.",
    limits:
      "La disposition intérieure du hangar, sa capacité d’accueil et la compatibilité avec des modèles précis de drones ne sont pas établies par cette reconstruction. L’ascenseur est représenté pour situer son emplacement dans la maquette, pas pour documenter son fonctionnement réel.",
    source:
      "Reconstruction Panoplie du concept SCX26 de Naval Group, d’après les visuels de référence utilisés pour la modélisation. Maquette non officielle, version du 18 novembre 2026.",
    marker: { x: 24.9, y: 66 },
    reference: null,
  },
];

export function isScx26RepereId(value: unknown): value is Scx26RepereId {
  return (
    typeof value === "string" &&
    (SCX26_REPERE_IDS as readonly string[]).includes(value)
  );
}

export function scx26RepereById(
  id: Scx26RepereId | null,
): Scx26Repere | undefined {
  return SCX26_REPERES.find((repere) => repere.id === id);
}

/** Identifiant DOM de la fiche d'un repère (cible de `aria-controls`). */
export function scx26FicheId(id: Scx26RepereId): string {
  return `fiche-${id}`;
}

export const SCX26_REPERE_PARAM = "repere";

/**
 * Repère demandé par l'URL (`?repere=pont-hangar`). Toute autre valeur est
 * ignorée : la planche reste alors sur sa vue d'ensemble.
 */
export function repereFromSearch(search: string): Scx26RepereId | null {
  const value = new URLSearchParams(search).get(SCX26_REPERE_PARAM);
  return isScx26RepereId(value) ? value : null;
}

/**
 * Chaîne de requête portant la sélection donnée, les autres paramètres
 * conservés. `null` retire le paramètre ; le résultat inclut le `?` initial ou
 * est vide.
 */
export function searchWithRepere(
  search: string,
  id: Scx26RepereId | null,
): string {
  const params = new URLSearchParams(search);
  if (id) params.set(SCX26_REPERE_PARAM, id);
  else params.delete(SCX26_REPERE_PARAM);
  const query = params.toString();
  return query ? `?${query}` : "";
}
