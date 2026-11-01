import { PROFILE_MESSAGES as M } from '@sat/shared';

/** "Nhân vật của tôi" on S10 (REQ-16 … REQ-18). */
export function FigureSection() {
  return (
    <section className="card pf-block pf-figure" aria-labelledby="pf-figure">
      <h2 id="pf-figure" className="pf-block__title">
        Nhân vật của tôi
      </h2>
      <p className="small muted">{M.figureSeenBy}</p>
    </section>
  );
}
