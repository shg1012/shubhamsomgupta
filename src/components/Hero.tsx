import homeHeroPortrait from '../assets/home-hero-portrait-optimized.webp';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from './ArrowRightIcon';

let hasPlayedHeroIntro = false;

export function Hero() {
  const [playIntro] = useState(() => !hasPlayedHeroIntro);

  useEffect(() => {
    if (!playIntro) {
      return;
    }

    hasPlayedHeroIntro = true;
  }, [playIntro]);

  const scrollToSelectedWork = () => {
    document.getElementById('selected-work')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <section
      className={`hero-section${playIntro ? ' hero-section--intro' : ''}`}
      data-motion-label="Arrival"
      data-motion-tone="acid"
    >
      <div className="hero-copy">
        <p className="hero-kicker">
          <span>Shubham Som Gupta</span>
          <span>Engineer ~ Photographer ~ Designer</span>
        </p>
        <h1 aria-label="Complex systems, made clear.">
          <span>Complex systems,</span>
          <strong>made clear.</strong>
        </h1>
        <p className="hero-positioning">
          Senior UX designer connecting field evidence, systems thinking, and visual craft across
          healthcare, services, and physical products.
        </p>
        <div className="hero-actions">
          <button className="button-primary" type="button" onClick={scrollToSelectedWork}>
            Explore selected work
            <ArrowRightIcon />
          </button>
          <Link className="button-secondary" to="/about">
            About my practice
          </Link>
        </div>
      </div>

      <figure className="hero-portrait">
        <img
          src={homeHeroPortrait}
          alt="Shubham Gupta standing in front of the Matterhorn in a snowy alpine landscape"
          width="1600"
          height="900"
          decoding="async"
          fetchPriority="high"
        />
        <figcaption>
          <span>Current practice</span>
          <strong>Healthcare, services &amp; complex systems</strong>
        </figcaption>
      </figure>

      <aside className="hero-note">
        <span>Design spine</span>
        <p>Context → evidence → insight → experiment → outcome.</p>
      </aside>
    </section>
  );
}
