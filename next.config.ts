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

// The older /admin studio's tools that the new studio (/creator) replaces.
// Temporary redirects: /admin keeps gallery uploads, the blog list and editor.
const OLD_STUDIO_REDIRECTS = [
  { source: "/admin/social", destination: "/creator/social" },
  { source: "/admin/essence", destination: "/creator/essence" },
  { source: "/admin/search", destination: "/creator/search?open=competitors" },
  { source: "/admin/landing", destination: "/creator/search?open=landing" },
  { source: "/admin/blog/generate", destination: "/creator/blog" },
  { source: "/admin/blog/ideas", destination: "/creator/blog" },
].map((r) => ({ ...r, permanent: false }));

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    return [...WEBFLOW_REDIRECTS, ...OLD_STUDIO_REDIRECTS];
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
