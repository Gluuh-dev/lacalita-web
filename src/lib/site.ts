// URL pública del sitio (para metadata, sitemap, OG). Define NEXT_PUBLIC_SITE_URL
// en producción (ej. https://lacalita.com); si no, cae a localhost.
// Se limpian BOM y espacios: al pegar el valor en el panel (o al escribirlo
// desde PowerShell) se cuela un ﻿ invisible y `new URL` revienta el build.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/^﻿/, '').trim().replace(/\/$/, '') || 'http://localhost:3000';

export const SITE_ICON = '/icon-512.png';
export const SEO_PRIMARY_IMAGE = '/seo/la-calita-beach-club.jpg';
export const SEO_SOCIAL_IMAGE = '/seo/la-calita-beach-club-og.jpg';

export const LOCALES = ['es', 'en', 'fr'] as const;

// alternates (hreflang) para una ruta sin prefijo de idioma, ej. '' o '/carta'.
// El canonical apunta al propio idioma: si /en/carta se declara canónica de
// /es/carta, Google desindexa las versiones en inglés y francés.
export function altLanguages(path: string, locale: string = 'es') {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = `${SITE_URL}/${l}${path}`;
  languages['x-default'] = `${SITE_URL}/es${path}`;
  return {canonical: `${SITE_URL}/${locale}${path}`, languages};
}

// Metadata de una página: título, descripción, hreflang/canonical y Open Graph,
// todo en el idioma que se está sirviendo. Evita repetir el bloque en cada page.
export function pageMeta({
  title,
  description,
  path,
  locale,
  images
}: {
  title: string;
  description: string;
  path: string;
  locale: string;
  images?: string[];
}) {
  const socialImages = images ?? [SEO_SOCIAL_IMAGE];

  return {
    title,
    description,
    alternates: altLanguages(path, locale),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${locale}${path}`,
      locale,
      type: 'website' as const,
      images: socialImages
    },
    twitter: {card: 'summary_large_image' as const, images: socialImages}
  };
}
