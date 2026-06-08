/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@workspace/ai", "@workspace/ui", "@workspace/engine"],
  devIndicators: false,
}

export default nextConfig
