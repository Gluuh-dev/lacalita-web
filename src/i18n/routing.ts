import {defineRouting} from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['es', 'en', 'fr'],
  defaultLocale: 'es',
  // Sin detección por idioma del navegador: la raíz lleva siempre a /es. Antes
  // un móvil en inglés entraba en /en aunque el enlace compartido fuera el de
  // siempre. El idioma se cambia a mano con el selector del menú.
  localeDetection: false
});
