import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getAbsoluteImageUrl, getCanonicalUrl, getSeoRoute, SITE_NAME } from '../seo/siteSeo';

function ensureMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);

  if (!element) {
    element = document.createElement('meta');
    document.head.append(element);
  }

  Object.entries(attributes).forEach(([name, value]) => element?.setAttribute(name, value));
}

export function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const route = getSeoRoute(pathname);
    const canonicalUrl = getCanonicalUrl(pathname);
    const imageUrl = getAbsoluteImageUrl(route.image);

    document.title = route.title;
    document.documentElement.lang = 'en';

    ensureMeta('meta[name="description"]', { name: 'description', content: route.description });
    ensureMeta('meta[name="robots"]', {
      name: 'robots',
      content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    });
    ensureMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: SITE_NAME });
    ensureMeta('meta[property="og:type"]', { property: 'og:type', content: route.ogType });
    ensureMeta('meta[property="og:title"]', { property: 'og:title', content: route.title });
    ensureMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: route.description,
    });
    ensureMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    ensureMeta('meta[property="og:image"]', { property: 'og:image', content: imageUrl });
    ensureMeta('meta[property="og:image:alt"]', {
      property: 'og:image:alt',
      content: `${route.title} preview`,
    });
    ensureMeta('meta[name="twitter:card"]', {
      name: 'twitter:card',
      content: 'summary_large_image',
    });
    ensureMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: route.title });
    ensureMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: route.description,
    });
    ensureMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: imageUrl });

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;

    let structuredData = document.head.querySelector<HTMLScriptElement>(
      'script[data-site-structured-data]',
    );
    if (!structuredData) {
      structuredData = document.createElement('script');
      structuredData.type = 'application/ld+json';
      structuredData.dataset.siteStructuredData = '';
      document.head.append(structuredData);
    }
    structuredData.textContent = JSON.stringify(route.structuredData).replace(/</g, '\\u003c');
  }, [pathname]);

  return null;
}
