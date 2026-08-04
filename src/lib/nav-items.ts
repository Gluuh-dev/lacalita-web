// Menú único: el mismo en el navbar general y en el de la hamburguesería, para
// que desde cualquier página se llegue a las cuatro cartas. Las claves son las
// de `nav` en messages/*.json; cada cabecera pone su propia traducción.
export const NAV_ITEMS = [
  {key: 'home', href: '/'},
  {key: 'breakfast', href: '/carta/desayunos'},
  {key: 'restaurant', href: '/carta/restaurante'},
  {key: 'cocktails', href: '/carta/cocteles'},
  {key: 'burger', href: '/burguer/carta'},
  {key: 'events', href: '/eventos'},
  {key: 'gallery', href: '/galeria'},
  {key: 'location', href: '/ubicacion'}
] as const;

// Solo con sesión: la entrada al panel no se enseña a los clientes.
export const ADMIN_ITEM = {key: 'admin', href: '/admin'} as const;

export function isActive(href: string, pathname: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}
