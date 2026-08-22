import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

interface ActiveScene {
  index: number;
  count: number;
  label: string;
  tone: string;
}

interface Particle {
  orbit: number;
  phase: number;
  speed: number;
  size: number;
  y: number;
}

const sceneTones = ['acid', 'ice', 'violet', 'coral'];
const backgroundParticleCount = 128;
const backgroundParticleMinOrbit = 40;
const backgroundParticleOrbitSpan = 320;
const ambientOrbitDurationMs = 5_000;
const ambientOrbitCycleMs = 8_000;
const ambientOrbitRestMs = ambientOrbitCycleMs - ambientOrbitDurationMs;

const revealSelector = [
  // Keep the full case-study article visible; its smaller children reveal independently.
  '.page-shell > section:not(.case-study-stack)',
  '.page-shell > aside',
  '.page-shell > nav',
  '.section-header > *',
  '.project-card',
  '.practice-card',
  '.conference-collage__image',
  '.field-notes__list > a',
  '.writing-preview__list > a',
  '.writing-entry',
  '.photo-tile',
  '.photo-card',
  '.contact-card',
  '.project-summary > div',
  '.project-at-a-glance dl > div',
  '.metric-card',
  '.decision-trail li',
  '.star-card',
  '.case-study-figure',
  '.markdown-body > h2',
  '.about-origin__timeline li',
  '.about-principles article',
  '.about-employment li',
  '.about-ai__workflow article',
].join(',');

const routeLabels: Record<string, string> = {
  '/': 'Arrival',
  '/about': 'Practice',
  '/contact': 'Connect',
  '/photography': 'Observation',
  '/writing': 'Field notes',
};

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function deterministicValue(index: number, offset: number) {
  const value = Math.sin(index * 12.9898 + offset * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function createParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, index) => ({
    orbit:
      backgroundParticleMinOrbit +
      deterministicValue(index, 1) * backgroundParticleOrbitSpan,
    phase: deterministicValue(index, 2) * Math.PI * 2,
    speed: 0.45 + deterministicValue(index, 3) * 0.9,
    size: 0.75 + deterministicValue(index, 4) * 2.2,
    y: deterministicValue(index, 5),
  }));
}

function sceneLabel(element: HTMLElement, pathname: string, index: number) {
  const explicitLabel = element.dataset.motionLabel;

  if (explicitLabel) {
    return explicitLabel;
  }

  const heading = element.querySelector<HTMLElement>('h1, h2');
  const eyebrow = element.querySelector<HTMLElement>('.eyebrow');
  const derivedLabel = eyebrow?.textContent?.split('/')[0]?.trim() || heading?.textContent?.trim();

  return derivedLabel || routeLabels[pathname] || `Chapter ${index + 1}`;
}

function routeName(pathname: string) {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/project/')) return 'project';
  if (pathname.startsWith('/work/')) return 'category';
  if (['/about', '/contact', '/photography', '/writing'].includes(pathname)) {
    return pathname.replace(/^\//, '');
  }
  return 'not-found';
}

export function MotionStage() {
  const location = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [compactCanvas, setCompactCanvas] = useState(() =>
    window.matchMedia('(max-width: 760px)').matches,
  );
  const [activeScene, setActiveScene] = useState<ActiveScene>({
    index: 0,
    count: 1,
    label: routeLabels[location.pathname] ?? 'Portfolio',
    tone: sceneTones[0],
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReducedMotion(mediaQuery.matches);

    syncPreference();
    mediaQuery.addEventListener('change', syncPreference);

    return () => mediaQuery.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 760px)');
    const syncCanvasMode = () => setCompactCanvas(mediaQuery.matches);

    syncCanvasMode();
    mediaQuery.addEventListener('change', syncCanvasMode);

    return () => mediaQuery.removeEventListener('change', syncCanvasMode);
  }, []);

  useEffect(
    () => () => {
      const root = document.documentElement;
      root.classList.remove('motion-enabled');
      delete root.dataset.motionRoute;
      delete root.dataset.motionTone;
    },
    [],
  );

  useEffect(() => {
    const root = document.documentElement;
    const main = document.getElementById('main-content');
    let scenes: HTMLElement[] = [];
    let revealObserver: IntersectionObserver | null = null;
    let mutationFrame = 0;
    let scrollFrame = 0;
    let lastSceneIndex = -1;

    root.classList.add('motion-enabled');
    root.dataset.motionRoute = routeName(location.pathname);

    const updateScrollState = () => {
      scrollFrame = 0;
      const scrollRange = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const pageProgress = clamp(window.scrollY / scrollRange);
      const viewportCenter = window.innerHeight * 0.52;
      let nearestSceneIndex = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;
      const sceneStates = scenes.map((scene, index) => {
        const rect = scene.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
        const sceneProgress = clamp(
          (window.innerHeight * 0.9 - rect.top) / (window.innerHeight * 0.9 + rect.height),
        );

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestSceneIndex = index;
        }

        return { scene, sceneProgress };
      });

      progressRef.current = pageProgress;
      root.style.setProperty('--motion-page-progress', pageProgress.toFixed(4));
      root.style.setProperty('--motion-page-position', `${(pageProgress * 100).toFixed(2)}%`);

      sceneStates.forEach(({ scene, sceneProgress }) => {
        scene.style.setProperty(
          '--motion-scene-rotation',
          `${(-24 + sceneProgress * 48).toFixed(2)}deg`,
        );
        scene.style.setProperty(
          '--motion-scene-offset',
          `${((sceneProgress - 0.5) * -34).toFixed(2)}px`,
        );
      });

      if (scenes.length && nearestSceneIndex !== lastSceneIndex) {
        lastSceneIndex = nearestSceneIndex;
        const scene = scenes[nearestSceneIndex];
        const tone = scene.dataset.motionTone ?? sceneTones[nearestSceneIndex % sceneTones.length];
        root.dataset.motionTone = tone;
        setActiveScene({
          index: nearestSceneIndex,
          count: scenes.length,
          label: sceneLabel(scene, location.pathname, nearestSceneIndex),
          tone,
        });
      }
    };

    const requestScrollUpdate = () => {
      if (!scrollFrame) {
        scrollFrame = window.requestAnimationFrame(updateScrollState);
      }
    };

    const collectMotionElements = () => {
      const page = main?.querySelector<HTMLElement>('.page-shell');

      if (!page) {
        return;
      }

      scenes = Array.from(page.children).filter(
        (element): element is HTMLElement =>
          element instanceof HTMLElement &&
          (['SECTION', 'ASIDE', 'NAV', 'ARTICLE'].includes(element.tagName) ||
            element.hasAttribute('data-motion-scene')),
      );

      if (!scenes.length) {
        scenes = [page];
      }

      lastSceneIndex = -1;

      scenes.forEach((scene, index) => {
        scene.classList.add('motion-scene');
        scene.dataset.motionIndex = String(index);
        scene.dataset.motionTone ??= sceneTones[index % sceneTones.length];
      });

      const revealElements = Array.from(page.querySelectorAll<HTMLElement>(revealSelector));
      revealObserver?.disconnect();

      if (!reducedMotion) {
        revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-motion-visible');
                revealObserver?.unobserve(entry.target);
              }
            });
          },
          // A zero threshold prevents unusually tall targets from becoming impossible to reveal.
          { rootMargin: '0px 0px -10% 0px', threshold: 0 },
        );
      }

      revealElements.forEach((element, index) => {
        const isInitiallyVisible = element.getBoundingClientRect().top < window.innerHeight * 0.94;

        if (reducedMotion || isInitiallyVisible || element.classList.contains('is-motion-visible')) {
          element.classList.remove('motion-reveal');
          element.classList.add('is-motion-visible');
          element.style.removeProperty('--motion-delay');
        } else {
          element.classList.add('motion-reveal');
          element.style.setProperty('--motion-delay', `${Math.min((index % 6) * 45, 225)}ms`);
          revealObserver?.observe(element);
        }
      });

      updateScrollState();
    };

    const scheduleCollection = () => {
      window.cancelAnimationFrame(mutationFrame);
      mutationFrame = window.requestAnimationFrame(collectMotionElements);
    };

    const mutationObserver = new MutationObserver(scheduleCollection);
    if (main) {
      mutationObserver.observe(main, { childList: true, subtree: true });
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: event.clientX / Math.max(1, window.innerWidth) - 0.5,
        y: event.clientY / Math.max(1, window.innerHeight) - 0.5,
      };
    };

    collectMotionElements();
    if (!reducedMotion) {
      window.addEventListener('scroll', requestScrollUpdate, { passive: true });
      window.addEventListener('resize', scheduleCollection, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    return () => {
      mutationObserver.disconnect();
      revealObserver?.disconnect();
      window.cancelAnimationFrame(mutationFrame);
      window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener('scroll', requestScrollUpdate);
      window.removeEventListener('resize', scheduleCollection);
      window.removeEventListener('pointermove', onPointerMove);
      root.style.removeProperty('--motion-page-progress');
      root.style.removeProperty('--motion-page-position');
    };
  }, [location.key, location.pathname, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return undefined;
    }

    const context = canvas.getContext('2d');

    if (!context) {
      return undefined;
    }

    if (reducedMotion || compactCanvas) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      return undefined;
    }

    const particles = createParticles(backgroundParticleCount);
    const ambientMotionEnabled = !['/writing', '/contact'].includes(location.pathname);
    let drawFrame = 0;
    let ambientFrame = 0;
    let ambientRestartTimer = 0;
    let ambientCycleStartedAt = 0;
    let ambientRotation = 0;
    let isPageVisible = !document.hidden;
    let width = 1;
    let height = 1;
    let pixelRatio = 1;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);

      const styles = window.getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue('--motion-accent').trim() || '#d9ff63';
      const axisX = width < 760 ? width * 0.84 : width * 0.52;
      const scrollRotation = progressRef.current * Math.PI * 7;
      const pointerX = pointerRef.current.x * 28;
      const pointerY = pointerRef.current.y * 18;

      particles.forEach((particle, index) => {
        const angle = particle.phase + ambientRotation + scrollRotation * particle.speed;
        const depth = (Math.sin(angle) + 1) / 2;
        const orbit = particle.orbit * (0.54 + depth * 0.5);
        const x = axisX + Math.cos(angle) * orbit + pointerX * depth;
        const travel = progressRef.current * height * (0.34 + particle.speed * 0.12);
        const y =
          ((particle.y * (height + 180) + travel + Math.sin(angle * 0.7) * 22 + pointerY + 90) %
            (height + 180)) -
          90;

        context.globalAlpha = 0.08 + depth * 0.38;
        context.fillStyle = accent;
        context.beginPath();
        context.arc(x, y, particle.size * (0.72 + depth * 0.72), 0, Math.PI * 2);
        context.fill();

        if (index % 7 === 0) {
          context.globalAlpha = 0.035 + depth * 0.06;
          context.strokeStyle = accent;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(axisX, y);
          context.lineTo(x, y);
          context.stroke();
        }
      });

      context.globalAlpha = 1;
    };

    const requestDraw = () => {
      if (
        drawFrame ||
        ambientFrame ||
        !isPageVisible ||
        document.body.classList.contains('lightbox-open')
      ) {
        return;
      }

      drawFrame = window.requestAnimationFrame(() => {
        drawFrame = 0;
        draw();
      });
    };

    const animateAmbientOrbit = (timestamp: number) => {
      ambientFrame = 0;

      if (!isPageVisible) {
        return;
      }

      const orbitProgress = clamp((timestamp - ambientCycleStartedAt) / ambientOrbitDurationMs);
      const easedProgress = 0.5 - Math.cos(orbitProgress * Math.PI) / 2;
      ambientRotation = easedProgress * Math.PI * 2;

      if (!document.body.classList.contains('lightbox-open')) {
        draw();
      }

      if (orbitProgress < 1) {
        ambientFrame = window.requestAnimationFrame(animateAmbientOrbit);
      } else {
        ambientRestartTimer = window.setTimeout(() => {
          ambientCycleStartedAt = performance.now();
          ambientRotation = 0;
          ambientFrame = window.requestAnimationFrame(animateAmbientOrbit);
        }, ambientOrbitRestMs);
      }
    };

    const startAmbientOrbit = () => {
      window.cancelAnimationFrame(ambientFrame);
      window.clearTimeout(ambientRestartTimer);
      ambientCycleStartedAt = performance.now();
      ambientRotation = 0;
      ambientFrame = window.requestAnimationFrame(animateAmbientOrbit);
    };

    const stopAmbientOrbit = () => {
      window.cancelAnimationFrame(ambientFrame);
      window.clearTimeout(ambientRestartTimer);
      ambientFrame = 0;
      ambientRestartTimer = 0;
    };

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;

      if (isPageVisible) {
        if (ambientMotionEnabled) startAmbientOrbit();
        draw();
      } else {
        stopAmbientOrbit();
      }
    };

    const onResize = () => {
      resizeCanvas();
      draw();
    };

    const motionToneObserver = new MutationObserver(draw);
    motionToneObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion-tone'],
    });

    resizeCanvas();
    draw();
    window.addEventListener('resize', onResize, { passive: true });
    if (ambientMotionEnabled) {
      startAmbientOrbit();
      window.addEventListener('scroll', requestDraw, { passive: true });
      window.addEventListener('pointermove', requestDraw, { passive: true });
    }
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      motionToneObserver.disconnect();
      window.cancelAnimationFrame(drawFrame);
      stopAmbientOrbit();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', requestDraw);
      window.removeEventListener('pointermove', requestDraw);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [compactCanvas, location.pathname, reducedMotion]);

  return (
    <>
      <div className="motion-stage" aria-hidden="true">
        <canvas ref={canvasRef} className="motion-stage__particles" />
        <div className="motion-stage__axis">
          <span className="motion-stage__axis-progress" />
          <span className="motion-stage__axis-node" />
        </div>
      </div>
      <div
        className={`motion-stage__hud motion-stage__hud--${activeScene.tone}`}
        aria-hidden="true"
      >
        <span>
          Scene {String(activeScene.index + 1).padStart(2, '0')} /{' '}
          {String(activeScene.count).padStart(2, '0')}
        </span>
        <strong>{activeScene.label}</strong>
      </div>
    </>
  );
}
