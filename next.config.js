/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    return config;
  },
  experimental: {
    turbo: false,
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/dashboard", // Redirect
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
