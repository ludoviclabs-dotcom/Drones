import {
  SCX26_REPERES,
  scx26FicheId,
  type Scx26RepereId,
} from "@/data/hud/scx26";

/**
 * Liste des repères : équivalent clavier et lecteur d'écran des repères posés
 * sur le visuel. Chaque bouton ouvre ou referme la fiche de son repère.
 */
export function Scx26RepereList({
  selectedId,
  onToggle,
}: {
  selectedId: Scx26RepereId | null;
  onToggle: (id: Scx26RepereId) => void;
}) {
  return (
    <ul className="divide-y divide-line" aria-label="Repères de la planche">
      {SCX26_REPERES.map((repere) => {
        const selected = repere.id === selectedId;
        const descriptionId = `scx26-repere-${repere.id}-description`;

        return (
          <li key={repere.id}>
            <button
              type="button"
              // Filet actif en ombre interne : la règle globale
              // `* { border-color }` neutralise les couleurs de bordure Tailwind.
              className={`group flex min-h-12 w-full items-start gap-3 px-4 py-3 text-left motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent lg:px-5 ${
                selected
                  ? "bg-surface-2 shadow-[inset_2px_0_0_var(--color-accent)]"
                  : "hover:bg-surface"
              }`}
              aria-expanded={selected}
              aria-controls={scx26FicheId(repere.id)}
              aria-describedby={descriptionId}
              data-repere={repere.id}
              onClick={() => onToggle(repere.id)}
            >
              <span className="font-mono text-[11px] leading-5 tracking-[0.08em] text-accent">
                {repere.number}
              </span>
              <span
                className={`min-w-0 flex-1 font-mono text-[11px] uppercase leading-5 tracking-[0.13em] ${
                  selected ? "text-ink" : "text-ink-dim group-hover:text-ink"
                }`}
              >
                {repere.title}
              </span>
              <span
                className="font-mono text-[10px] uppercase leading-5 tracking-[0.1em] text-ink-faint"
                aria-hidden="true"
              >
                {selected ? "Ouverte" : "Ouvrir"}
              </span>
            </button>
            <p
              id={descriptionId}
              className="px-4 pb-3 pl-[2.9rem] font-mono text-[10px] leading-relaxed text-ink-faint lg:px-5 lg:pl-[3.15rem]"
            >
              {repere.shortLabel}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
