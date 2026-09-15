import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/perfil/'],
    },
    sitemap: 'https://www.taioposicion.com/sitemap.xml',
  };
}
