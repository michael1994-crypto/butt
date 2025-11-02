import type {NextConfig} from 'next';
import withPWAInit from '@ducanh2912/next-pwa';

const isTurbopack = !!process.env.TURBOPACK;

const pwa = withPWAInit({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development' || isTurbopack,
  allowedOrigins: ['https://defectplus.com', 'https://9000-firebase-studio-1761645024463.cluster-qxqlf3vb3nbf2r42l5qfoebdry.cloudworkstations.dev'],
});

const nextConfig: NextConfig = {
  /* config options here */
  distDir: 'next',
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https' as const,
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default pwa(nextConfig);
