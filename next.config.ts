import type {NextConfig} from 'next';
import withPWAInit from '@ducanh2912/next-pwa';

const pwa = withPWAInit({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  // Recommended: set to false when testing in development
  register: true,
  skipWaiting: true,
  allowedOrigins: ['https://9000-firebase-studio-1761645024463.cluster-qxqlf3vb3nbf2r42l5qfoebdry.cloudworkstations.dev'],
});

const nextConfig: NextConfig = {
  /* config options here */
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
  experimental: {
    turbo: {
        rules: {},
    },
  }
};

export default pwa(nextConfig);
