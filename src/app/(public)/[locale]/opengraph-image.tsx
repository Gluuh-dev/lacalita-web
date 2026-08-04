import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {ImageResponse} from 'next/og';

// Imagen que sale al compartir el enlace (WhatsApp, Instagram, Google…). Se
// dibuja con el logo de marca sobre el atardecer de la casa, así que hay vista
// previa sin depender de una foto. Para cambiarla por una fotografía, basta con
// dejar un `opengraph-image.jpg` en esta misma carpeta y borrar este archivo.
export const alt = 'La Calita Beach Club — Salobreña, Granada';
export const size = {width: 1200, height: 630};
export const contentType = 'image/png';

const CLAIM: Record<string, string> = {
  es: 'Beach club · Restaurante · Cafetería — Salobreña',
  en: 'Beach club · Restaurant · Café — Salobreña',
  fr: 'Beach club · Restaurant · Café — Salobreña'
};

export default async function OpengraphImage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  // El logo va en blanco: el SVG de marca es marrón, así que se invierte.
  const logo = readFileSync(join(process.cwd(), 'public/brand/logo-texto-debajo.svg')).toString('base64');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 48,
          // El mismo atardecer que la cabecera de eventos.
          backgroundImage: 'radial-gradient(125% 135% at 78% 0%, #e8ab6f 0%, #c67c46 30%, #8a5230 62%, #2f1d12 100%)',
          color: '#ffffff'
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/svg+xml;base64,${logo}`}
          width={470}
          height={322}
          alt=""
          style={{filter: 'brightness(0) invert(1)'}}
        />
        <div style={{fontSize: 34, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,.88)'}}>
          {CLAIM[locale] ?? CLAIM.es}
        </div>
      </div>
    ),
    {...size}
  );
}
