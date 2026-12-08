import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();
const config: NextConfig = {
  poweredByHeader: false,
  // Keep locale rewrites on the original origin, including numeric loopback hosts.
  skipProxyUrlNormalize: true,
  devIndicators: false,
};

export default withNextIntl(config);
