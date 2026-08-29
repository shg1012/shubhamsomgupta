import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MotionStage } from './components/MotionStage';
import { RouteSeo } from './components/RouteSeo';
import { ScrollToTopButton } from './components/ScrollToTopButton';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then(({ AboutPage }) => ({ default: AboutPage })),
);
const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then(({ CategoryPage }) => ({ default: CategoryPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then(({ ContactPage }) => ({ default: ContactPage })),
);
const HomePage = lazy(() =>
  import('./pages/HomePage').then(({ HomePage }) => ({ default: HomePage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then(({ NotFoundPage }) => ({ default: NotFoundPage })),
);
const PhotographyPage = lazy(() =>
  import('./pages/PhotographyPage').then(({ PhotographyPage }) => ({ default: PhotographyPage })),
);
const ProjectPage = lazy(() =>
  import('./pages/ProjectPage').then(({ ProjectPage }) => ({ default: ProjectPage })),
);
const WritingPage = lazy(() =>
  import('./pages/WritingPage').then(({ WritingPage }) => ({ default: WritingPage })),
);

function RouteEffects() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (hash) {
      return;
    }

    window.scrollTo({ top: 0, behavior: 'auto' });

    const main = document.getElementById('main-content');
    const focusRouteHeading = () => {
      const heading = main?.querySelector<HTMLElement>('h1');

      if (!heading) {
        return false;
      }

      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      return true;
    };

    if (focusRouteHeading()) {
      return;
    }

    let timeout = 0;
    const observer = new MutationObserver(() => {
      if (focusRouteHeading()) {
        observer.disconnect();
        window.clearTimeout(timeout);
      }
    });

    if (main) {
      observer.observe(main, { childList: true, subtree: true });
    }

    timeout = window.setTimeout(() => {
      observer.disconnect();
      main?.focus({ preventScroll: true });
    }, 2000);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [hash, pathname]);

  return null;
}

function RouteLoadingFallback() {
  return (
    <div className="page-shell route-loading">
      <p className="eyebrow" role="status">
        Loading page…
      </p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <RouteSeo />
      <RouteEffects />
      <MotionStage />
      <div className="portfolio-underlay">
        <Header />
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/work/:categorySlug" element={<CategoryPage />} />
              <Route path="/project/:projectSlug" element={<ProjectPage />} />
              <Route path="/photography" element={<PhotographyPage />} />
              <Route path="/writing" element={<WritingPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <ScrollToTopButton />
      </div>
    </>
  );
}
