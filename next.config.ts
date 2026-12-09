import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { loader: 'custom', loaderFile: './scripts/image-loader.ts', deviceSizes: [640, 960, 1300], imageSizes: [320, 480] },
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
};
export default config;
