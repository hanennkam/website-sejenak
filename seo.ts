import { createServer, type HtmlTagDescriptor, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

type Site = typeof import('./src/site');

const json = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

// Fakta bisnes untuk Google. Semua dari site.ts, dan semuanya juga tertulis di website.
const facts = (s: Site) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      '@id': `${s.SITE_URL}/#bisnes`,
      name: 'Sejenak Photobooth',
      alternateName: 'Sejenak',
      description: 'Sewa photobooth dengan kru untuk majlis kahwin, rumah terbuka dan event syarikat.',
      url: `${s.SITE_URL}/`,
      logo: `${s.SITE_URL}/sejenak-avatar.jpg`,
      image: [`${s.SITE_URL}/og.jpg`, ...s.PHOTOS.slice(0, 3).map((p) => s.SITE_URL + p.src)],
      telephone: `+${s.WHATSAPP}`,
      priceRange: `RM${s.PACKAGES[0].price} - RM${s.PACKAGES[s.PACKAGES.length - 1].price}`,
      areaServed: ['Klang Valley', 'Kuala Lumpur', 'Putrajaya', 'Selangor', 'Ipoh'],
      sameAs: [`https://www.instagram.com/${s.INSTAGRAM}/`],
      makesOffer: s.PACKAGES.map((p) => ({
        '@type': 'Offer',
        price: p.price,
        priceCurrency: 'MYR',
        itemOffered: { '@type': 'Service', name: `Sewa photobooth ${p.hours} jam`, description: p.fit },
      })),
    },
    {
      '@type': 'WebSite',
      name: 'Sejenak Photobooth',
      alternateName: 'Sejenak',
      url: `${s.SITE_URL}/`,
      inLanguage: 'ms',
      publisher: { '@id': `${s.SITE_URL}/#bisnes` },
    },
    {
      '@type': 'FAQPage',
      mainEntity: s.FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ],
});

// Masa build: tulis isi website terus dalam HTML, dan sediakan robots.txt serta sitemap.xml.
export function seo(): Plugin {
  let page: { html: string; site: Site };
  return {
    name: 'sejenak-seo',
    apply: 'build',
    async buildStart() {
      const server = await createServer({
        configFile: false,
        plugins: [react()],
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        optimizeDeps: { noDiscovery: true },
      });
      try {
        const { App } = await server.ssrLoadModule('/src/App.tsx');
        const site = (await server.ssrLoadModule('/src/site.ts')) as Site;
        const { createElement } = await import('react');
        const { renderToString } = await import('react-dom/server');
        page = { html: renderToString(createElement(App)), site };
      } finally {
        await server.close();
      }
    },
    transformIndexHtml(html, { path }) {
      if (path !== '/index.html') return html;
      const { SITE_URL, GOOGLE_VERIFICATION } = page.site;
      if (!html.includes('<!--app-->')) throw new Error('index.html perlukan <!--app--> dalam #root');
      const tags: HtmlTagDescriptor[] = [
        { injectTo: 'head', tag: 'link', attrs: { rel: 'canonical', href: `${SITE_URL}/` } },
        { injectTo: 'head', tag: 'meta', attrs: { property: 'og:url', content: `${SITE_URL}/` } },
        { injectTo: 'head', tag: 'meta', attrs: { property: 'og:image', content: `${SITE_URL}/og.jpg` } },
        { injectTo: 'head', tag: 'script', attrs: { type: 'application/ld+json' }, children: json(facts(page.site)) },
      ];
      if (GOOGLE_VERIFICATION) tags.push({ injectTo: 'head', tag: 'meta', attrs: { name: 'google-site-verification', content: GOOGLE_VERIFICATION } });
      return { html: html.replace('<!--app-->', () => page.html), tags };
    },
    generateBundle() {
      const { SITE_URL } = page.site;
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n` });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`,
      });
    },
  };
}
