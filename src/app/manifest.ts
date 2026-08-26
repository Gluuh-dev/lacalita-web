import type {MetadataRoute} from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'La Calita Beach Club',
    short_name: 'La Calita',
    description: 'Carta digital de La Calita Beach Club — Salobreña.',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf6ef',
    theme_color: '#faf6ef',
    icons: [
      {src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any'},
      {src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'},
      {src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'},
      {src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'}
    ],
    // Android: mantener pulsado el icono de la app da acceso directo al panel.
    // (iOS lo ignora; ahí se entra manteniendo pulsado el logo de la barra.)
    shortcuts: [{name: 'Administración', url: '/admin/login'}]
  };
}
