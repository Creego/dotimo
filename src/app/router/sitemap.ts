// Public, indexable pages that go into sitemap.xml (generated at build, see deploy/sitemap-file.ts).
// Every other page of this template is behind a login, and /auth/* is closed in robots.txt.
// Add paths here when you build more public pages (pricing, docs), e.g. ['/', '/pricing'].
// sitemap.spec.ts checks each path is a real, public route.
export const SITEMAP_PATHS: readonly string[] = ['/']
