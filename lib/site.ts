/** The public address of the site. Set NEXT_PUBLIC_SITE_URL on Vercel once you have your own domain. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/+$/, ''); // no trailing slash, so links like `${siteUrl}/sitemap.xml` stay clean

export const siteTitle = 'Guru Vikram · Full-stack AI Engineer';
export const siteDescription =
  'Guru Vikram, full-stack AI engineer in India. A portfolio that works like a desktop: AI products, MCP servers, ERPs and websites, a working terminal, and skills with proof.';
