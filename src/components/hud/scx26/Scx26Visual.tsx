import Image from "next/image";
import { RegistrationMarks } from "@/components/registration-marks";
import {
  SCX26_REPERES,
  SCX26_VISUAL,
  scx26FicheId,
  type Scx26RepereId,
} from "@/data/hud/scx26";

/**
 * Visuel annoté de la planche : aperçu trois-quarts arrière et ses repères.
 *
 * Les repères sont de vrais boutons posés sur le visuel ; ils partagent la
 * sélection de la liste. Sans rendu (`SCX26_VISUAL` nul), le cadre le dit
 * explicitement au lieu d'afficher une image de substitution : la planche se
 * lit alors par sa liste et ses fiches.
 * La scène 3D, quand elle existera, prendra place dans ce même cadre avec les
 * mêmes props.
 */
export function Scx26Visual({
  selectedId,
  onToggle,
}: {
  selectedId: Scx26RepereId | null;
  onToggle: (id: Scx26RepereId) => void;
}) {
  return (
    <div
      className="relative aspect-video min-w-0 overflow-hidden border border-line bg-[#11100c]"
      role="group"
      aria-label={
        SCX26_VISUAL
          ? "Visuel annoté : vue trois-quarts arrière de la maquette"
          : "Visuel annoté : emplacement provisoire, aperçu non publié"
      }
      data-scx26-visual={SCX26_VISUAL ? "image" : "placeholder"}
    >
      {SCX26_VISUAL ? (
        <Image
          src={SCX26_VISUAL.src}
          alt={SCX26_VISUAL.alt}
          width={SCX26_VISUAL.width}
          height={SCX26_VISUAL.height}
          unoptimized
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-line)_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] opacity-60"
          aria-hidden="true"
        />
      )}
      <RegistrationMarks className="m-3" />

      {SCX26_VISUAL ? null : (
        <div className="absolute left-4 top-4 max-w-[min(26rem,calc(100%-2rem))] border border-dashed bg-panel/90 px-3 py-2.5 sm:left-6 sm:top-6 sm:px-4 sm:py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
            Emplacement du visuel
          </p>
          <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-ink-dim sm:text-[11px]">
            Vue trois-quarts arrière de la maquette, non encore publiée. Le
            repère ci-dessous et la liste ouvrent la même fiche.
          </p>
        </div>
      )}

      {SCX26_REPERES.map((repere) => {
        const selected = repere.id === selectedId;
        return (
          <button
            key={repere.id}
            type="button"
            // Le bas du bouton (le point d'ancrage) tombe sur la zone désignée ;
            // la pastille reste au-dessus pour ne pas la masquer.
            className="group absolute flex -translate-x-[1.375rem] -translate-y-full flex-col items-start text-left focus-visible:outline-none"
            style={{ left: `${repere.marker.x}%`, top: `${repere.marker.y}%` }}
            aria-label={`${repere.number} ${repere.title}`}
            aria-expanded={selected}
            aria-controls={scx26FicheId(repere.id)}
            data-scx26-marker={repere.id}
            onClick={() => onToggle(repere.id)}
          >
            <span className="flex items-center gap-2">
              <span
                // Liseré en ombre interne : la règle globale `* { border-color }`
                // de `globals.css` l'emporte sur les couleurs de bordure Tailwind.
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-mono text-[11px] tracking-[0.08em] shadow-[inset_0_0_0_1px_var(--color-accent)] motion-safe:transition-colors group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-accent ${
                  selected
                    ? "bg-accent text-bg"
                    : "bg-panel/90 text-accent group-hover:bg-surface-2"
                }`}
              >
                {repere.number}
              </span>
              {/* Sous 640 px, la liste placée juste sous le visuel nomme le repère. */}
              <span
                className={`hidden border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] motion-safe:transition-colors sm:block ${
                  selected
                    ? "bg-surface-2 text-ink shadow-[inset_0_0_0_1px_var(--color-accent)]"
                    : "bg-panel/90 text-ink-dim group-hover:text-ink"
                }`}
              >
                {repere.title}
              </span>
            </span>
            <span
              className="ml-[1.375rem] h-4 w-px -translate-x-1/2 bg-accent sm:h-6"
              aria-hidden="true"
            />
            <span
              className="ml-[1.375rem] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent"
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}
