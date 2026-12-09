/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // This line tells Next.js to serve files from the public folder
  // even in standalone mode
  compress: true,
  // The packaged standalone runtime lives in the read-only Nix store.
  // Keep image resizing enabled while avoiding filesystem cache writes there.
  experimental: {
    isrFlushToDisk: false,
  },
}

export default nextConfig;
