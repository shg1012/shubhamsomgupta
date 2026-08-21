import { createElement, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { ModelViewerElement } from '@google/model-viewer';
import { Link } from 'react-router-dom';
import zeroBrushModelUrl from '../assets/models/zero-brush/zero-brush.glb?url';
import zeroBrushPoster from '../content/projects/zero-brush/images/hero-display.webp';
import { ArrowRightIcon } from './ArrowRightIcon';

type ModelState = 'poster' | 'loading' | 'ready' | 'error';

const orbitParticles = Array.from({ length: 18 }, (_, index) => index);
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const baseCameraTheta = 32;

export function MotionObjectLab() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<ModelViewerElement | null>(null);
  const degreeRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef(0);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [viewerRuntimeReady, setViewerRuntimeReady] = useState(
    () => typeof customElements !== 'undefined' && Boolean(customElements.get('model-viewer')),
  );
  const [modelState, setModelState] = useState<ModelState>('poster');
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReducedMotion(mediaQuery.matches);

    syncPreference();
    mediaQuery.addEventListener('change', syncPreference);

    return () => mediaQuery.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsNearViewport(entry.isIntersecting),
      { rootMargin: '720px 0px 720px 0px', threshold: 0 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isNearViewport || reducedMotion || viewerRuntimeReady) {
      return undefined;
    }

    let cancelled = false;
    setModelState('loading');

    const modelViewerGlobal = self as typeof self & {
      ModelViewerElement?: { dracoDecoderLocation?: string };
    };
    modelViewerGlobal.ModelViewerElement ??= {};
    modelViewerGlobal.ModelViewerElement.dracoDecoderLocation = `${import.meta.env.BASE_URL}draco/`;

    import('@google/model-viewer')
      .then(() => customElements.whenDefined('model-viewer'))
      .then(() => {
        if (!cancelled) {
          setViewerRuntimeReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setModelState('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isNearViewport, reducedMotion, viewerRuntimeReady]);

  useEffect(() => {
    const model = modelRef.current;

    if (!model || !viewerRuntimeReady || !isNearViewport || reducedMotion) {
      return undefined;
    }

    const onLoad = () => {
      model.cameraOrbit = `${String(baseCameraTheta + progressRef.current * 360)}deg 72deg 118%`;
      setModelState('ready');
    };
    const onError = () => setModelState('error');

    setModelState(model.loaded ? 'ready' : 'loading');
    model.addEventListener('load', onLoad);
    model.addEventListener('error', onError);

    return () => {
      model.removeEventListener('load', onLoad);
      model.removeEventListener('error', onError);
    };
  }, [isNearViewport, reducedMotion, viewerRuntimeReady]);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const stage = stageRef.current;

    if (!section || !sticky || !stage) {
      return undefined;
    }

    let scrollFrame = 0;
    let lastProgress = -1;

    const updateTurntable = () => {
      scrollFrame = 0;
      const sectionRect = section.getBoundingClientRect();
      const stickyStyles = window.getComputedStyle(sticky);
      const isSticky = stickyStyles.position === 'sticky';
      let progress = 0;

      if (isSticky) {
        const stickyTop = Number.parseFloat(stickyStyles.top) || 0;
        const availableTravel = Math.max(1, sectionRect.height - sticky.offsetHeight);
        progress = clamp((stickyTop - sectionRect.top) / availableTravel);
      } else {
        const stageRect = stage.getBoundingClientRect();
        const travelStart = window.innerHeight * 0.88;
        const availableTravel = Math.max(1, stageRect.height + window.innerHeight * 0.72);
        progress = clamp((travelStart - stageRect.top) / availableTravel);
      }

      if (reducedMotion) {
        progress = 0;
      }

      if (Math.abs(progress - lastProgress) < 0.0005) {
        return;
      }

      lastProgress = progress;
      progressRef.current = progress;
      const angle = progress * 360;

      section.style.setProperty('--model-turn-progress', progress.toFixed(4));
      section.style.setProperty('--model-turn-angle', `${angle.toFixed(2)}deg`);

      if (degreeRef.current) {
        degreeRef.current.textContent = `${String(Math.round(angle))}°`;
      }

      if (modelRef.current) {
        modelRef.current.cameraOrbit = `${(baseCameraTheta + angle).toFixed(2)}deg 72deg 118%`;
      }
    };

    const requestTurntableUpdate = () => {
      if (!scrollFrame) {
        scrollFrame = window.requestAnimationFrame(updateTurntable);
      }
    };

    updateTurntable();
    if (!reducedMotion) {
      window.addEventListener('scroll', requestTurntableUpdate, { passive: true });
      window.addEventListener('resize', requestTurntableUpdate, { passive: true });
    }

    return () => {
      window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener('scroll', requestTurntableUpdate);
      window.removeEventListener('resize', requestTurntableUpdate);
    };
  }, [reducedMotion, viewerRuntimeReady]);

  const shouldRenderModel = isNearViewport && !reducedMotion && viewerRuntimeReady;
  const statusText = reducedMotion
    ? 'Static model view'
    : modelState === 'ready'
      ? 'Scroll to rotate'
      : modelState === 'error'
        ? 'Static fallback shown'
        : modelState === 'loading'
          ? 'Loading 3D model'
          : '3D loads as you approach';

  const modelViewer = shouldRenderModel
    ? createElement('model-viewer', {
        ref: (element: HTMLElement | null) => {
          modelRef.current = element as ModelViewerElement | null;
        },
        className: 'motion-object-model',
        src: zeroBrushModelUrl,
        poster: zeroBrushPoster,
        alt: 'Three-dimensional Zero Brush concept with toothbrush, medicine holder, and docking base.',
        loading: 'eager',
        reveal: 'auto',
        'camera-orbit': '32deg 72deg 118%',
        'camera-target': '-0.039m 0.221m 0.156m',
        'field-of-view': '28deg',
        'interpolation-decay': '0',
        'interaction-prompt': 'none',
        'shadow-intensity': '0.78',
        'shadow-softness': '0.86',
        exposure: '1',
        'touch-action': 'pan-y',
        'aria-hidden': 'true',
        tabIndex: -1,
      })
    : null;

  return (
    <section
      ref={sectionRef}
      className="motion-object-lab"
      data-motion-label="Object in motion"
      data-motion-tone="ice"
      aria-labelledby="motion-object-title"
    >
      <div ref={stickyRef} className="motion-object-lab__sticky">
        <div className="motion-object-lab__copy">
          <p className="eyebrow">Industrial design / Zero Brush</p>
          <h2 id="motion-object-title">A familiar object, rebuilt around a visible routine.</h2>
          <p>
            Zero Brush is a 2019 functioning academic concept prototype developed through waste
            research, 39 documented ideas, physical prototypes, CAD, and two-person formative
            testing. Follow the spatial study, then open the case study for the evidence and
            unresolved limits.
          </p>
          <p className="motion-object-lab__instruction">
            Scroll through one complete turn. The page continues naturally after 360°.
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

        <div ref={stageRef} className="motion-object-stage" aria-hidden="true">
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
          </div>

          <div className={`motion-object-viewer motion-object-viewer--${modelState}`}>
            {modelViewer}
            {!shouldRenderModel || modelState === 'error' ? (
              <img
                className="motion-object-viewer__poster"
                src={zeroBrushPoster}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </div>

          <div className="motion-object-turntable">
            <span className="motion-object-turntable__status">{statusText}</span>
            <span className="motion-object-turntable__degrees" ref={degreeRef}>
              0°
            </span>
            <span className="motion-object-turntable__track">
              <span className="motion-object-turntable__progress" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
