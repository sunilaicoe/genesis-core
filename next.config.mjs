/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'genesis.aicoe.io',
      },
    ],
  },
  // Note: COOP/COEP headers are now set in middleware.ts for better control
  // This ensures WebContainer gets the cross-origin isolation it needs

  // Webpack configuration for server-side handling
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Externalize canvas, pdf-parse, pdf2json, mammoth, and tesseract.js on server side
      config.externals = [...(config.externals || []), 'canvas', 'pdf-parse', 'pdf2json', 'mammoth', 'tesseract.js', 'jsonpath'];
    }
    return config;
  },
};

export default nextConfig;
