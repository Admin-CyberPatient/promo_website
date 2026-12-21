import { defineConfig } from 'vite';

declare const process: { env: Record<string, string | undefined> };

// Four pages: the homepage, About us (21 Dec; How it works retired), Research and The beta. Paths are relative to this folder.
// Shared-link previews (WhatsApp, iMessage, LinkedIn, Slack) need the picture's full address. On Vercel the build
// knows the site's production domain; SITE_URL overrides it once the site has its own domain.
const SITE = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '')).replace(/\/$/, '');

export default defineConfig({
  plugins: [{ name: 'og-image-url', transformIndexHtml: (html) => (SITE ? html.replace('content="/og-image.jpg"', `content="${SITE}/og-image.jpg"`) : html) }],
  server: { port: 5300, strictPort: true },
  preview: { port: 5300, strictPort: true },
  build: {
    target: 'es2020',
    rollupOptions: {
      input: { home: 'index.html', about: 'about/index.html', research: 'research/index.html', beta: 'the-beta/index.html' },
    },
  },
});
