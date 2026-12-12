import {
  SCX26_BOARD,
  SCX26_THEMES,
  scx26FicheId,
  type Scx26Repere,
} from "@/data/hud/scx26";

/**
 * Fiche d'un repère. Toutes les fiches sont rendues ; les inactives portent
 * `hidden` (retirées de l'affichage et de l'arbre d'accessibilité, pas
 * seulement transparentes). Le fondu d'entrée vient de `.scx26-fiche` dans
 * `globals.css` et ne joue que hors « mouvement réduit ».
 *
 * « Ce qui reste à confirmer » est un bloc à part entière, jamais replié :
 * c'est une information de lecture, pas une note de bas de fiche.
 */
export function Scx26Fiche({
  repere,
  open,
}: {
  repere: Scx26Repere;
  open: boolean;
}) {
  const titleId = `${scx26FicheId(repere.id)}-titre`;

  return (
    <article
      id={scx26FicheId(repere.id)}
      className="scx26-fiche border-t border-line"
      aria-labelledby={titleId}
      hidden={!open}
      data-scx26-fiche={repere.id}
    >
      <header className="px-4 pt-4 lg:px-5 lg:pt-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
          {SCX26_THEMES[repere.theme]} · {repere.section}
        </p>
        <h3
          id={titleId}
          className="mt-1.5 font-serif text-2xl leading-tight text-ink"
        >
          <span className="font-mono text-sm tracking-[0.08em] text-ink-faint">
            {repere.number} —{" "}
          </span>
          {repere.title}
        </h3>
        <p className="mt-3 font-serif text-base leading-relaxed text-ink-dim">
          {repere.intro}
        </p>
      </header>

      <div className="mt-4 grid gap-px border-y border-line bg-line">
        <section
          className="bg-panel px-4 py-4 lg:px-5"
          aria-labelledby={`${titleId}-reconstruction`}
        >
          <h4
            id={`${titleId}-reconstruction`}
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint"
          >
            Ce que montre la reconstruction
          </h4>
          <p className="mt-2 font-serif text-[0.95rem] leading-relaxed text-ink-dim">
            {repere.reconstruction}
          </p>
        </section>
        <section
          className="bg-surface px-4 py-4 shadow-[inset_2px_0_0_var(--color-accent)] lg:px-5"
          aria-labelledby={`${titleId}-limites`}
          data-scx26-limits
        >
          <h4
            id={`${titleId}-limites`}
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent"
          >
            Ce qui reste à confirmer
          </h4>
          <p className="mt-2 font-serif text-[0.95rem] leading-relaxed text-ink">
            {repere.limits}
          </p>
        </section>
      </div>

      <footer className="px-4 py-4 lg:px-5">
        <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-stamp">
          Reconstruction non officielle Panoplie · {SCX26_BOARD.modelVersion}
        </p>
        <h4 className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">
          Source et méthode
        </h4>
        <p className="mt-2 font-mono text-[11px] leading-relaxed text-ink-dim">
          {repere.source}
        </p>
        {repere.reference ? (
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-ink-dim">
            <a
              href={repere.reference.href}
              className="text-accent underline underline-offset-4 hover:text-ink"
            >
              Voir le visuel de référence
            </a>
            {" — "}
            {repere.reference.caption}
          </p>
        ) : null}
      </footer>
    </article>
  );
}
