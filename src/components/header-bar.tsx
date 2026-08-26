'use client';

import {useEffect, useRef, useState} from 'react';
import {ChevronLeft} from 'lucide-react';
import {Link, usePathname} from '@/i18n/navigation';
import {cn} from '@/lib/utils';
import {useHideOnScroll} from '@/lib/use-hide-on-scroll';
import {useOverflowLock} from '@/lib/use-scroll-lock';

import LangSwitcher from './lang-switcher';
import {useHeaderMode} from './header-mode';
import {useIsAdmin} from '@/lib/use-is-admin';
import {NAV_ITEMS, ADMIN_ITEM, isActive} from '@/lib/nav-items';

// Origen del círculo del menú (donde está el botón, arriba a la derecha).
// El botón vive en un contenido max-w-7xl (80rem) centrado: por debajo de ese
// ancho min(50vw,40rem)=50vw y la fórmula equivale al borde del viewport.
const M_ORIGIN = 'calc(50vw + min(50vw, 40rem) - 2.05rem) 1.75rem';
const M_OPEN = `circle(150% at ${M_ORIGIN})`;
const M_CLOSED = `circle(0px at ${M_ORIGIN})`;

export default function HeaderBar({
  labels
}: {
  labels: {
    home: string;
    menu: string;
    events: string;
    gallery: string;
    location: string;
    breakfast: string;
    restaurant: string;
    cocktails: string;
    burger: string;
    editMenu: string;
    admin: string;
    openMenu: string;
    closeMenu: string;
  };
}) {
  const {mode} = useHeaderMode();
  const isAdmin = useIsAdmin();
  const pathname = usePathname();
  const cartaMatch = pathname.match(/^\/carta\/([^/]+)(?:\/([^/]+))?/);
  const currentCarta = cartaMatch ? cartaMatch[1] : null;
  // El restaurante usa el tema base `calita`; su slug no coincide con el token.
  const currentCartaTheme = currentCarta === 'restaurante' ? 'calita' : currentCarta;
  // Detalle de producto: el logo cede el sitio a un chevron de vuelta a la carta.
  const cartaSub = cartaMatch?.[2];
  const onProductDetail = !!currentCarta && !!cartaSub && !['fav', 'list', 'video'].includes(cartaSub);

  // El mismo menú en todas las páginas (y el mismo que en la hamburguesería).
  const overlayLinks = [
    ...NAV_ITEMS.map((n) => ({href: n.href, label: labels[n.key], active: isActive(n.href, pathname)})),
    ...(isAdmin && currentCarta ? [{href: '/admin/menus', label: labels.editMenu, active: false}] : []),
    ...(isAdmin ? [{href: ADMIN_ITEM.href, label: labels.admin, active: false}] : [])
  ];
  const {scrolled} = useHideOnScroll();
  const [open, setOpen] = useState(false);

  // ponytail: entrada al admin sin enlace visible — mantener pulsado el logo 1,2 s.
  // Necesario en la PWA instalada, donde no hay barra de direcciones para teclear /admin.
  const press = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdStart = () => {
    press.current = setTimeout(() => {
      press.current = null;
      window.location.href = '/admin/login';
    }, 1200);
  };
  const holdEnd = () => {
    if (press.current) clearTimeout(press.current);
    press.current = null;
  };

  // Como el menú de la hamburguesería: sin sacar el body del flujo, para que la
  // barra de scroll no desaparezca y la página no salte al abrir y cerrar.
  useOverflowLock(open);

  // Marca en <body> que el menú está abierto: los elementos fijos ajenos al
  // header (p. ej. la cuenta atrás de eventos) se ocultan por CSS.
  useEffect(() => {
    document.body.toggleAttribute('data-menu-open', open);
    return () => document.body.removeAttribute('data-menu-open');
  }, [open]);

  // Páginas que empiezan con una cabecera oscura a sangre: el navbar va encima.
  const darkHeader = pathname === '/eventos' || pathname.startsWith('/eventos/');
  // En las cartas (como en la hamburguesería) el navbar es transparente mientras
  // no hay scroll. También en el selector /carta, para no partir su fondo.
  const overlay = (mode.overHero || !!currentCarta || pathname === '/carta' || darkHeader) && !scrolled;
  const onMedia = overlay && (mode.hasMedia || darkHeader);
  const light = onMedia;
  // Sobre el hero ya se ve el logo grande: el de la barra estorba hasta el scroll.
  const hideLogo = mode.overHero && !scrolled && !open;

  return (
    // Navbar, logo y menú desplegable se tiñen con el tema de la carta activa.
    <div data-theme={currentCartaTheme ?? undefined} className="contents">
      <header
        className={cn(
          // Barra a todo el ancho; el contenido (logo + menú) se limita a xl y
          // se centra, para que en PC no queden pegados a las esquinas.
          'fixed inset-x-0 top-0 z-50 h-14 px-4 transition-[background-color,border-color] duration-300 animate-in fade-in slide-in-from-top duration-500',
          onMedia
            ? 'bg-gradient-to-b from-black/40 to-transparent'
            : overlay
              ? 'bg-transparent'
              // En las cartas, al hacer scroll, debe continuar tan sólido como
              // el bloque de filtros. En el resto de la web conserva el vidrio.
              : currentCarta
                ? 'bg-bg'
                : 'bg-bg/70 backdrop-blur-md',
          open && 'border-transparent bg-transparent'
        )}
      >
        <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-3">
        {/* pl-1.5 = los mismos 6px que el icono del menú queda metido dentro de
            su botón (36px de botón, 24px de glifo). Así ambos tienen el mismo
            margen óptico respecto al borde y comparten centro vertical. */}
        {onProductDetail ? (
          <Link href={`/carta/${currentCarta}`} aria-label={labels.menu} className="flex items-center pl-0.5">
            <ChevronLeft className={cn('size-7 transition', light && !open ? 'text-white' : 'text-ink')} />
          </Link>
        ) : (
        <Link
          href="/"
          aria-label="La Calita"
          onPointerDown={holdStart}
          onPointerUp={holdEnd}
          onPointerLeave={holdEnd}
          onPointerCancel={holdEnd}
          className={cn(
            'flex select-none items-center pl-1.5 [-webkit-touch-callout:none]',
            hideLogo && 'pointer-events-none'
          )}
        >
          {/* Máscara en vez de <img>: el logo toma el color del tema de la carta. */}
          <span
            aria-hidden
            className={cn('block h-8 w-[37px] transition duration-300', hideLogo && 'opacity-0')}
            style={{
              backgroundColor: light && !open ? '#ffffff' : 'var(--brand-deep)',
              WebkitMaskImage: 'url(/brand/logo-solo.svg)',
              maskImage: 'url(/brand/logo-solo.svg)',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskPosition: 'center',
              maskPosition: 'center'
            }}
          />
        </Link>
        )}

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? labels.closeMenu : labels.openMenu}
          // Sobre foto o vídeo, el glifo en blanco con una sombra ligera: la
          // píldora oscura que llevaba antes ensuciaba el hero.
          className={cn(
            'relative z-[46] flex size-9 items-center justify-center rounded-full',
            open || !light ? 'text-ink' : 'text-white [filter:drop-shadow(0_1px_3px_rgba(0,0,0,.5))]'
          )}
        >
          <span className="relative block h-4 w-6" aria-hidden>
            <span className={cn('absolute left-0 h-[2px] w-6 rounded-full bg-current transition-all duration-300', open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0')} />
            <span className={cn('absolute left-0 top-1/2 h-[2px] w-6 -translate-y-1/2 rounded-full bg-current transition-all duration-300', open ? 'opacity-0' : 'opacity-100')} />
            <span className={cn('absolute left-0 h-[2px] w-6 rounded-full bg-current transition-all duration-300', open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-0')} />
          </span>
        </button>
        </div>
      </header>

      {/* Menú móvil: círculo que se expande desde el botón (como en hamburguesería). */}
      <div
        aria-hidden={open ? undefined : true}
        className="fixed inset-0 z-[45] bg-bg"
        style={{
          clipPath: open ? M_OPEN : M_CLOSED,
          WebkitClipPath: open ? M_OPEN : M_CLOSED,
          transition: 'clip-path 520ms cubic-bezier(.4,0,.2,1), -webkit-clip-path 520ms cubic-bezier(.4,0,.2,1)',
          pointerEvents: open ? 'auto' : 'none'
        }}
      >
        {/* Misma tipografía, tamaño y entrada escalonada que el menú de la
            hamburguesería: un único menú en toda la web. */}
        <nav className="flex h-full flex-col items-center justify-center gap-4 px-6 md:gap-5">
          {overlayLinks.map((f, i) => {
            const cls = cn('font-adam text-3xl uppercase tracking-[0.04em] transition-colors md:text-5xl', f.active ? 'text-[var(--nav-active)]' : 'text-ink');
            const style = {
              opacity: open ? 1 : 0,
              transform: open ? 'translateY(0)' : 'translateY(18px)',
              transition: 'opacity 400ms ease, transform 400ms ease',
              transitionDelay: open ? `${200 + i * 70}ms` : '0ms'
            };
            return f.href.startsWith('/admin') ? (
              <a key={f.href} href={f.href} onClick={() => setOpen(false)} className={cls} style={style}>
                {f.label}
              </a>
            ) : (
              <Link key={f.href} href={f.href} onClick={() => setOpen(false)} className={cls} style={style}>
                {f.label}
              </Link>
            );
          })}
          <div
            className="mt-2 scale-125"
            style={{
              opacity: open ? 1 : 0,
              transform: open ? 'translateY(0)' : 'translateY(18px)',
              transition: 'opacity 400ms ease, transform 400ms ease',
              transitionDelay: open ? `${200 + overlayLinks.length * 70}ms` : '0ms'
            }}
          >
            <LangSwitcher />
          </div>
        </nav>
      </div>
    </div>
  );
}
