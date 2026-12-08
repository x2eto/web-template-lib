import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './src/config/site.config.ts';

let siteHost = '';
try {
  siteHost = new URL(SITE.url).hostname;
} catch {
  siteHost = '';
}

const placeholderDomains = ['example.com', 'example.org', 'example.net'];
const isPlaceholderUrl =
  !siteHost || placeholderDomains.some((domain) => siteHost === domain || siteHost.endsWith(`.${domain}`));

// 构建时拦截示例域名，避免新站把 demo 域名带上线；dev / preview 不受影响
if (process.argv.includes('build') && isPlaceholderUrl && process.env.ALLOW_PLACEHOLDER_URL !== '1') {
  throw new Error(
    `SITE.url 仍是示例域名（${SITE.url || '空'}）。\n` +
      '请先在 src/config/site.config.ts 中填写正式域名再构建。\n' +
      '仅对模板仓库做构建自检时，可用 ALLOW_PLACEHOLDER_URL=1 npm run build。'
  );
}

export default defineConfig({
  site: SITE.url,
  output: 'static',
  build: { format: 'directory' },
  integrations: [sitemap()],
  vite: {
    build: { cssCodeSplit: false }
  }
});
