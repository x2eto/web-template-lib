import type { APIRoute } from 'astro';
import { SITE } from '../config/site.config';

/** 站点图标跟随 SITE.accent 生成，换品牌色不用另换 favicon */
export const GET: APIRoute = () => {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">',
    `<rect width="64" height="64" rx="14" fill="${SITE.accent}"/>`,
    '<path d="M32 12 52 32 32 52 12 32Z" fill="#fff"/>',
    `<path d="M32 20v24M20 32h24" stroke="${SITE.accent}" stroke-width="2" opacity="0.3"/>`,
    '</svg>'
  ].join('');

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400'
    }
  });
};
