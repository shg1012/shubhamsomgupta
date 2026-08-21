import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from './ArrowRightIcon';

const orbitParticles = Array.from({ length: 18 }, (_, index) => index);

export function MotionObjectLab() {
  return (
    <section
      className="motion-object-lab"
      data-motion-label="Object in motion"
      data-motion-tone="ice"
      aria-labelledby="motion-object-title"
    >
      <div className="motion-object-lab__copy">
        <p className="eyebrow">Industrial design / Zero Brush</p>
        <h2 id="motion-object-title">A familiar object, rebuilt around a visible routine.</h2>
        <p>
          Zero Brush is a 2019 functioning academic concept prototype developed through waste
          research, 39 documented ideas, physical prototypes, CAD, and two-person formative
          testing. Follow the spatial study, then open the case study for the evidence and
          unresolved limits.
        </p>
        <ul className="motion-object-lab__legend" aria-label="Case study evidence">
          <li>Functioning prototype</li>
          <li>39 ideas</li>
          <li>2 test participants</li>
        </ul>
        <Link className="text-action" to="/project/zero-brush">
          Open the Zero Brush case study
          <ArrowRightIcon />
        </Link>
      </div>

      <div className="motion-object-stage" aria-hidden="true">
        <div className="motion-object-stage__label">
          <span>Concept study</span>
          <strong>2019</strong>
        </div>
        <div className="motion-object-orbit">
          <span className="motion-object-orbit__ring motion-object-orbit__ring--one" />
          <span className="motion-object-orbit__ring motion-object-orbit__ring--two" />
          <span className="motion-object-orbit__ring motion-object-orbit__ring--three" />
          {orbitParticles.map((particle) => (
            <span
              className="motion-object-orbit__particle"
              key={particle}
              style={
                {
                  '--particle-angle': `${particle * 20}deg`,
                  '--particle-radius': `${116 + (particle % 4) * 18}px`,
                  '--particle-lift': `${-74 + (particle % 6) * 28}px`,
                } as CSSProperties
              }
            />
          ))}
          <div className="motion-object-proxy">
            <span className="motion-object-proxy__head" />
            <span className="motion-object-proxy__neck" />
            <span className="motion-object-proxy__body" />
            <span className="motion-object-proxy__core" />
          </div>
        </div>
      </div>
    </section>
  );
}
