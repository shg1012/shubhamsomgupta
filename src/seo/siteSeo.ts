import { categories } from '../data/categories';
import { profile } from '../data/profile';
import { projects } from '../data/projects';

export const SITE_URL = 'https://www.shubhamxdesign.in';
export const SITE_NAME = 'Shubham X Design';
export const PERSON_NAME = 'Shubham Som Gupta';

const DEFAULT_IMAGE = '/images/home-shubham-matterhorn.webp';
const DEFAULT_DESCRIPTION =
  'Shubham Som Gupta is a senior UX designer simplifying complex healthcare, service, and product experiences through research, systems thinking, and visual craft.';

const categoryDescriptions: Record<string, string> = {
  'digital-experience':
    'Digital UX case studies by Shubham Som Gupta across healthcare, enterprise platforms, workflow design, research synthesis, and design systems.',
  'industrial-experience':
    'Industrial design case studies by Shubham Som Gupta connecting physical products, operational workflows, field research, and service delivery.',
  'branding-and-identity':
    'Brand, identity, and retail work by Shubham Som Gupta across visual systems, creative direction, launches, editorial design, and physical touchpoints.',
};

type StructuredData = Record<string, unknown> | Record<string, unknown>[];

export interface SeoRoute {
  path: string;
  title: string;
  description: string;
  image: string;
  ogType: 'website' | 'profile' | 'article';
  structuredData: StructuredData;
}

const publicProfiles = profile.socials
  .map((social) => social.href)
  .filter((href) => href.startsWith('https://'));

const personId = `${SITE_URL}/#person`;
const websiteId = `${SITE_URL}/#website`;

function absoluteUrl(path: string) {
  return path.startsWith('http') ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function pageTitle(label: string) {
  return `${label} | Shubham S. Gupta`;
}

function pageSchema(path: string, name: string, description: string, type = 'WebPage') {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    isPartOf: { '@id': websiteId },
    about: { '@id': personId },
  };
}

const staticRoutes: SeoRoute[] = [
  {
    path: '/',
    title: pageTitle('Design Portfolio'),
    description: DEFAULT_DESCRIPTION,
    image: DEFAULT_IMAGE,
    ogType: 'website',
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': websiteId,
          url: `${SITE_URL}/`,
          name: SITE_NAME,
          alternateName: ['Shubham Som Gupta Portfolio', 'shubhamxdesign'],
          description: DEFAULT_DESCRIPTION,
          inLanguage: 'en',
          publisher: { '@id': personId },
        },
        {
          '@type': 'Person',
          '@id': personId,
          name: PERSON_NAME,
          alternateName: 'Shubham S. Gupta',
          url: `${SITE_URL}/about/`,
          image: absoluteUrl(DEFAULT_IMAGE),
          jobTitle: profile.role,
          description: profile.shortBio,
          sameAs: publicProfiles,
        },
        pageSchema('/', pageTitle('Design Portfolio'), DEFAULT_DESCRIPTION),
      ],
    },
  },
  {
    path: '/about/',
    title: pageTitle('About'),
    description:
      'About Shubham Som Gupta, a senior UX designer working across enterprise healthcare, service design, research, interaction design, and visual systems.',
    image: DEFAULT_IMAGE,
    ogType: 'profile',
    structuredData: [
      pageSchema(
        '/about/',
        pageTitle('About'),
        'About Shubham Som Gupta and his multidisciplinary UX design practice.',
        'ProfilePage',
      ),
      {
        '@context': 'https://schema.org',
        '@type': 'Person',
        '@id': personId,
        name: PERSON_NAME,
        alternateName: 'Shubham S. Gupta',
        url: `${SITE_URL}/about/`,
        image: absoluteUrl(DEFAULT_IMAGE),
        jobTitle: profile.role,
        description: profile.shortBio,
        sameAs: publicProfiles,
      },
    ],
  },
  {
    path: '/photography/',
    title: pageTitle('Photography'),
    description:
      'Photography by Shubham Som Gupta, exploring nature, people, streets, motion, light, and visual observation alongside his design practice.',
    image: '/images/photo-kingfisher.png',
    ogType: 'website',
    structuredData: pageSchema(
      '/photography/',
      pageTitle('Photography'),
      'A curated photography practice by Shubham Som Gupta.',
      'ImageGallery',
    ),
  },
  {
    path: '/writing/',
    title: pageTitle('Writing'),
    description:
      'Published writing by Shubham Som Gupta on healthcare UX, research practice, interaction craft, systems thinking, and multidisciplinary design.',
    image: DEFAULT_IMAGE,
    ogType: 'website',
    structuredData: pageSchema(
      '/writing/',
      pageTitle('Writing'),
      'Published essays and field notes by Shubham Som Gupta.',
      'CollectionPage',
    ),
  },
  {
    path: '/contact/',
    title: pageTitle('Contact'),
    description:
      'Contact Shubham Som Gupta about healthcare UX, workflow and service design, product strategy, identity systems, or portfolio conversations.',
    image: DEFAULT_IMAGE,
    ogType: 'website',
    structuredData: pageSchema(
      '/contact/',
      pageTitle('Contact'),
      'Contact Shubham Som Gupta about UX and multidisciplinary design work.',
      'ContactPage',
    ),
  },
];

const categoryRoutes: SeoRoute[] = categories.map((category) => {
  const path = `/work/${category.slug}/`;
  const description = categoryDescriptions[category.slug] ?? category.description;

  return {
    path,
    title: pageTitle(category.title),
    description,
    image: DEFAULT_IMAGE,
    ogType: 'website',
    structuredData: pageSchema(path, pageTitle(category.title), description, 'CollectionPage'),
  };
});

const projectRoutes: SeoRoute[] = projects
  .filter((project) => !project.draft)
  .map((project) => {
    const path = `/project/${project.slug}/`;
    const description = project.seo?.description || project.shortDescription;
    const image = project.heroImage || project.thumbnail || DEFAULT_IMAGE;

    return {
      path,
      title: pageTitle(project.title),
      description,
      image,
      ogType: 'article',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        '@id': `${absoluteUrl(path)}#project`,
        url: absoluteUrl(path),
        name: project.title,
        description,
        image: absoluteUrl(image),
        dateCreated: project.year?.match(/^\d{4}$/)?.[0],
        creator: { '@id': personId },
        author: { '@id': personId },
        genre: project.tags,
        keywords: project.tags.join(', '),
        isPartOf: { '@id': websiteId },
      },
    } satisfies SeoRoute;
  });

export const seoRoutes = [...staticRoutes, ...categoryRoutes, ...projectRoutes];

export function normalizePath(pathname: string) {
  if (pathname === '/') return '/';
  return `/${pathname.replace(/^\/+|\/+$/g, '')}/`;
}

export function getSeoRoute(pathname: string) {
  const normalizedPath = normalizePath(pathname);
  return seoRoutes.find((route) => route.path === normalizedPath) ?? staticRoutes[0];
}

export function getCanonicalUrl(pathname: string) {
  return absoluteUrl(normalizePath(pathname));
}

export function getAbsoluteImageUrl(image: string) {
  return absoluteUrl(image);
}
