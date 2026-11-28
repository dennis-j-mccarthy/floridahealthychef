import type { NextConfig } from "next";

// Old Webflow addresses (floridahealthychef.com before the move to Vercel)
// → their new homes, permanent, so Google carries rankings and links over.
const WEBFLOW_REDIRECTS = [
  { source: "/blog-articles/:slug", destination: "/blog/:slug" },
  { source: "/blog-category/:slug", destination: "/blog" },
  // four recipe slugs ended in a stray "-" on Webflow
  { source: "/recipes/avocado-cacao-pudding-with-coconut-milk-with-cream-", destination: "/recipes/avocado-cacao-pudding-with-coconut-milk-with-cream" },
  { source: "/recipes/festive-high-protien-deviled-eggs-", destination: "/recipes/festive-high-protien-deviled-eggs" },
  { source: "/recipes/gluten-free-morning-sunshine-bread-", destination: "/recipes/gluten-free-morning-sunshine-bread" },
  { source: "/recipes/gut-loving-papaya-pineapple-boats-", destination: "/recipes/gut-loving-papaya-pineapple-boats" },
  { source: "/gallery/:item", destination: "/gallery" },
  { source: "/category/:slug", destination: "/store" },
  { source: "/checkout", destination: "/store" },
  { source: "/paypal-checkout", destination: "/store" },
  { source: "/order-confirmation", destination: "/store" },
  { source: "/home-copy", destination: "/" },
  { source: "/old-home", destination: "/" },
  { source: "/search", destination: "/" },
  { source: "/extra-components/:slug", destination: "/" },
  { source: "/utility-pages/:slug", destination: "/" },
].map((r) => ({ ...r, permanent: true }));

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    return WEBFLOW_REDIRECTS;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.prod.website-files.com",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;
