# Google SEO benchmark for the portfolio

Date checked: 2026-08-29

Scope: a small public portfolio site. Sources are limited to official Google Search Central and PageSpeed documentation.

## Audit benchmark

### 1. Crawlable pages and links

- Every public portfolio page should resolve at a stable HTTP(S) URL and return useful visible HTML without requiring login or interaction.
- Important routes should be linked with standard `<a href="...">` links. Google says it generally crawls links only when they are anchor elements with an `href`; script-only navigation is not reliable for discovery.
- Pages intended for Search must not be blocked by `robots.txt`, `noindex`, authentication, or another access control.

Source: [Google link best practices](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [Google supported meta tags](https://developers.google.com/search/docs/crawling-indexing/special-tags)

### 2. Sitemap

- Host the sitemap at the site root and list fully qualified, absolute canonical URLs only.
- Include pages that should appear in Search; omit duplicate, redirected, private, draft, or non-canonical URLs.
- Submit the sitemap through Search Console and reference it from `robots.txt`.
- A sitemap helps discovery and provides a canonical signal, but does not guarantee indexing or improve ranking by itself.

Source: [Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Crawling and indexing FAQ](https://developers.google.com/search/help/crawling-index-faq)

### 3. Titles and descriptions

- Give every indexable page a unique, concise, descriptive `<title>` that matches its visible primary heading and page content.
- Avoid vague labels, repetition, boilerplate, and keyword stuffing; keep site branding concise.
- Give important pages accurate, human-readable, page-specific meta descriptions. Google may instead create a query-specific snippet from visible page content.

Source: [Title-link guidance](https://developers.google.com/search/docs/appearance/title-link), [Snippet and meta-description guidance](https://developers.google.com/search/docs/appearance/snippet)

### 4. Canonical URLs

- Each indexable page should declare its preferred absolute URL with `rel="canonical"`.
- Redirect alternate URL forms when practical, use the same canonical URLs in the sitemap, and link internally to those preferred forms.
- Redirects and `rel="canonical"` are strong signals; sitemap inclusion is weaker. Canonicals are hints, and Google can select a different URL.

Source: [Canonicalization overview](https://developers.google.com/search/docs/crawling-indexing/canonicalization), [How to specify a canonical](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

### 5. Structured data

- Use valid JSON-LD where it truthfully describes visible page content. Place it on the page it describes and use the most specific appropriate type.
- A portfolio home page can use accurate `WebSite` and `Person` information; Google specifically recommends `WebSite` structured data to express a preferred site name.
- Validate deployed markup with Google's Rich Results Test and inspect representative URLs in Search Console.
- Valid structured data only creates eligibility for supported search features; it does not guarantee a rich result or higher ranking.

Source: [Structured-data introduction](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data), [General structured-data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [Site-name guidance](https://developers.google.com/search/docs/appearance/site-names)

### 6. Mobile usability and Core Web Vitals

- Audit the same responsive content and navigation on mobile because Google uses mobile crawling by default.
- Target good Core Web Vitals at the 75th percentile: LCP within 2.5 seconds, INP below 200 ms, and CLS below 0.1.
- Review both mobile and desktop PageSpeed Insights. Lab data helps debug; field data represents real users over the previous 28-day period. A new or low-traffic site may not have enough field data yet.
- Good Core Web Vitals support page experience, but are one part of Google's broader ranking systems rather than a standalone guarantee.

Source: [Core Web Vitals and Search](https://developers.google.com/search/docs/appearance/core-web-vitals), [About PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/about), [Technical SEO basics](https://developers.google.com/search/docs/fundamentals/get-started)

### 7. Image SEO

- Put important portfolio images in standard `<img src="...">` or `<picture>` markup; Google does not index CSS background images as page images.
- Supply concise, descriptive alt text, useful filenames, relevant nearby text, and a fallback `src` for responsive images.
- Use appropriately sized responsive images and modern supported formats to protect loading performance while retaining useful quality.
- Choose a representative, high-resolution image for each page's structured data and `og:image`; avoid generic or extreme-aspect-ratio choices.
- Consider an image sitemap only when important images are otherwise difficult to discover.

Source: [Google Images SEO best practices](https://developers.google.com/search/docs/appearance/google-images)

### 8. Indexing and ranking expectations

- Search Console verification and sitemap submission start monitoring and discovery; they do not create immediate rankings.
- Google says crawling can take from a few days to a few weeks. A request in URL Inspection is suitable for a few priority URLs, but repeated requests do not accelerate crawling.
- Inclusion is not guaranteed. Google prioritizes high-quality, useful content, and there is no method that guarantees first position.
- Monitor Search Console's Page Indexing, Core Web Vitals, Enhancements, Manual Actions, and Performance reports. Evaluate branded queries first, then project- and expertise-specific queries once impressions accumulate.

Source: [Ask Google to recrawl](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl), [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Crawling and indexing FAQ](https://developers.google.com/search/help/crawling-index-faq)

## Practical pass criteria for this portfolio

A strong technical SEO baseline means all intended public routes are directly crawlable, internally linked, present once in the root sitemap, self-canonicalized, supplied with unique titles/descriptions and truthful JSON-LD, usable on mobile, and free of serious Core Web Vitals regressions. Portfolio images should be discoverable through HTML and described in context. Search Console should show the sitemap as successfully read and priority URLs as indexed over time.

This baseline makes the site eligible and understandable; ranking still depends on content usefulness, relevance to specific queries, external references, competition, and time for crawling and evaluation.
