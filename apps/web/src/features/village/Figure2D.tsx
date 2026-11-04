import { type DrawableFigure, describeFigure } from '@sat/shared';

/**
 * A still 2D picture of the HV's figure for the lobby without 3D (019 AC-11.4): head with the figure's skin and hair
 * colour, a body and legs — tokens only (`--skin-*`, `--chibi-*`).
 */
export function Figure2D({ figure }: { figure: DrawableFigure }) {
  const skin = `var(--skin-${figure.skin})`;
  const hair = `var(--chibi-${figure.hairColor})`;
  return (
    <svg
      className="lobby-figure2d"
      viewBox="0 0 120 180"
      role="img"
      aria-label={describeFigure(figure)}
    >
      <ellipse cx="60" cy="172" rx="36" ry="6" className="lobby-figure2d__shadow" />
      <rect x="44" y="132" width="12" height="36" rx="5" className="lobby-figure2d__leg" />
      <rect x="64" y="132" width="12" height="36" rx="5" className="lobby-figure2d__leg" />
      <rect x="34" y="92" width="52" height="48" rx="16" className="lobby-figure2d__body" />
      <circle cx="60" cy="58" r="38" style={{ fill: skin }} />
      <path d="M22 56 Q60 2 98 56 Q86 34 60 34 Q34 34 22 56Z" style={{ fill: hair }} />
      <circle cx="47" cy="62" r="4" className="lobby-figure2d__eye" />
      <circle cx="73" cy="62" r="4" className="lobby-figure2d__eye" />
      <path d="M52 76 Q60 83 68 76" className="lobby-figure2d__mouth" />
    </svg>
  );
}
