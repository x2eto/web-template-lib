/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

/** AdSense 注入的全局变量 */
interface Window {
  adsbygoogle?: unknown[];
}
