import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const config: NextConfig = {
  poweredByHeader: false,
  skipProxyUrlNormalize: true,
  devIndicators: false,
  serverExternalPackages: ['@electric-sql/pglite'],
};

export default withNextIntl(config);
