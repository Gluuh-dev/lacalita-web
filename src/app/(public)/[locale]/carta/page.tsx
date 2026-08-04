import {setRequestLocale, getTranslations} from 'next-intl/server';
import {getMenus} from '@/lib/queries';
import {pageMeta} from '@/lib/site';
import MenuCard from '@/components/menu-card';

// Un motivo por esquina, girado hacia ella y con el color de su tema
// (hamburguesería reutiliza motivo-carta, como en su propia página).
const MOTIVOS = [
  {slug: 'desayunos', src: '/brand/motivo-desayunos.svg', color: '#8a9a52', caja: '-left-32 -top-20 origin-top-left -rotate-12', foco: '0% 0%'},
  {slug: 'restaurante', src: '/brand/motivo-restaurante.svg', color: '#eb9a55', caja: '-right-32 -top-20 origin-top-right rotate-12', foco: '100% 0%'},
  {slug: 'cocteles', src: '/brand/motivo-cocteles.svg', color: '#2e6e8e', caja: '-bottom-20 -left-32 origin-bottom-left rotate-12', foco: '0% 100%'},
  {slug: 'hamburgueseria', src: '/brand/motivo-carta.svg', color: '#c36148', caja: '-bottom-20 -right-32 origin-bottom-right -rotate-12', foco: '100% 100%'}
] as const;

// Dos máscaras cruzadas: el dibujo y un degradado radial anclado en la esquina,
// que lo apaga hacia el centro por igual en todas las direcciones (sin cortes).
const motivoStyle = (src: string, color: string, foco: string) => {
  const fundido = `radial-gradient(105% 105% at ${foco}, #000 0%, #000 32%, transparent 82%)`;
  return {
    backgroundColor: color,
    WebkitMaskImage: `url(${src}), ${fundido}`,
    maskImage: `url(${src}), ${fundido}`,
    WebkitMaskComposite: 'source-in',
    maskComposite: 'intersect',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskSize: 'cover, 100% 100%',
    maskSize: 'cover, 100% 100%',
    WebkitMaskPosition: 'center',
    maskPosition: 'center'
  };
};

export const revalidate = 300;

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'meta'});
  return pageMeta({title: t('cartaTitle'), description: t('cartaDesc'), path: '/carta', locale});
}

export default async function CartaSelector({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('menu');
  const tCarta = await getTranslations('carta');
  const menus = await getMenus();

  return (
    // min-h-svh: la selección de cartas llena la pantalla y el pie queda debajo,
    // fuera de vista hasta que se hace scroll.
    <div className="relative isolate flex w-full min-h-svh flex-1 flex-col overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {MOTIVOS.map((m) => (
          <span
            key={m.slug}
            className={`absolute ${m.caja} h-[min(68vw,32rem)] w-[min(140vw,66rem)] opacity-[0.16]`}
            style={motivoStyle(m.src, m.color, m.foco)}
          />
        ))}
      </div>

      {/* Móvil: el título arranca justo bajo el navbar. De sm en adelante sobra
          alto y el bloque se centra en la pantalla. */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-start px-4 pb-32 pt-20 sm:justify-center sm:px-8 sm:pt-32">
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <div className="eyebrow mb-3">{t('title')}</div>
        <h1 className="h-section font-serif">{tCarta('question')}</h1>
        <p className="mt-3 text-lg text-ink-2">{tCarta('intro')}</p>
      </div>

      {/* Mismas tarjetas que la portada: textura de cada carta e icono en cristal. */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {menus.map((m) => (
          <MenuCard key={m.id} menu={m} locale={locale} priority />
        ))}
      </div>
      </main>
    </div>
  );
}
