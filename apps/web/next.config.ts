import type { NextConfig } from 'next';

import { validateApiBaseUrl } from './src/platform/http/environment';

validateApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
