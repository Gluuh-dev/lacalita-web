'use client';

import {useEffect, useState} from 'react';
import QRCode from 'qrcode';
import {Download, Copy, Check} from 'lucide-react';
import {toast} from 'sonner';
import {btn, btnGhost, card} from '@/components/admin/ui';

export type QrTarget = {key: string; label: string; hint: string; url: string};

// Nivel alto de corrección de errores: un QR impreso en una mesa se raya, se
// mancha y se moja. Con 'H' sigue leyéndose con hasta un 30% dañado.
const OPCIONES = {errorCorrectionLevel: 'H' as const, margin: 2, color: {dark: '#243b53', light: '#ffffff'}};

// Logo en el centro: tapa un ~4% y el nivel 'H' recupera hasta un 30%. El resto
// del margen se reserva para lo que de verdad estropea un QR de mesa: grasa,
// roces y reflejos. Por eso no se agranda más aunque se lea igual en pantalla.
const LOGO = '/brand/logo-solo.svg';
const LOGO_RATIO = 372.7 / 270; // proporción del viewBox
const LOGO_ANCHO = 0.24; // del lado del QR

function descargar(nombre: string, href: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = nombre;
  a.click();
}

function aDataUri(svg: string) {
  let binario = '';
  new TextEncoder().encode(svg).forEach((b) => (binario += String.fromCharCode(b)));
  return `data:image/svg+xml;base64,${btoa(binario)}`;
}

// El logo viene en marrón de marca; se repinta con la tinta del QR para que sea
// una sola pieza. La regla `*{fill}` pisa también los colores por clase.
let logoCache: Promise<string> | null = null;
function logoTenido() {
  logoCache ??= fetch(LOGO)
    .then((r) => r.text())
    .then((t) => t.replace(/<svg([^>]*)>/, `<svg$1><style>*{fill:${OPCIONES.color.dark} !important}</style>`));
  return logoCache;
}

// Dibuja el QR en un lienzo y estampa el logo sobre un cojín blanco.
async function pngConLogo(url: string, lado = 1024) {
  const canvas = document.createElement('canvas');
  await QRCode.toCanvas(canvas, url, {...OPCIONES, width: lado});
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas.toDataURL('image/png');

  const img = new Image();
  img.src = aDataUri(await logoTenido());
  await img.decode();

  const w = canvas.width * LOGO_ANCHO;
  const h = w / LOGO_RATIO;
  const x = (canvas.width - w) / 2;
  const y = (canvas.height - h) / 2;
  const aire = canvas.width * 0.025;

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x - aire, y - aire, w + aire * 2, h + aire * 2, canvas.width * 0.03);
  ctx.fill();
  ctx.drawImage(img, x, y, w, h);
  return canvas.toDataURL('image/png');
}

// En el SVG el logo va incrustado como data URI: el archivo sigue siendo
// autónomo, que es lo que espera la imprenta.
async function svgConLogo(qr: string, logoSvg: string) {
  const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(qr);
  if (!vb) return qr;
  const lado = Number(vb[1]);
  const w = lado * LOGO_ANCHO;
  const h = w / LOGO_RATIO;
  const x = (lado - w) / 2;
  const y = (Number(vb[2]) - h) / 2;
  const aire = lado * 0.025;
  const datos = aDataUri(logoSvg);
  const capa =
    `<rect x="${x - aire}" y="${y - aire}" width="${w + aire * 2}" height="${h + aire * 2}" rx="${lado * 0.03}" fill="#ffffff"/>` +
    `<image href="${datos}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  return qr.replace('</svg>', `${capa}</svg>`);
}

export default function QrManager({targets}: {targets: QrTarget[]}) {
  const [pngs, setPngs] = useState<Record<string, string>>({});
  const [copiado, setCopiado] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    Promise.all(targets.map(async (t) => [t.key, await pngConLogo(t.url)] as const)).then((pares) => {
      if (vivo) setPngs(Object.fromEntries(pares));
    });
    return () => {
      vivo = false;
    };
  }, [targets]);

  // El SVG se genera al pulsar: es el formato para imprenta (no pixela).
  const bajarSvg = async (t: QrTarget) => {
    const [qr, logo] = await Promise.all([QRCode.toString(t.url, {...OPCIONES, type: 'svg'}), logoTenido()]);
    const svg = await svgConLogo(qr, logo);
    const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    descargar(`qr-${t.key}.svg`, url);
    URL.revokeObjectURL(url);
  };

  const copiar = async (t: QrTarget) => {
    await navigator.clipboard.writeText(t.url);
    setCopiado(t.key);
    toast.success('Enlace copiado');
    setTimeout(() => setCopiado(null), 1500);
  };

  return (
    <>
      <p className="mb-5 text-sm text-ink-3">
        Descárgalos e imprímelos. El PNG vale para pantalla y para imprimir en casa; el SVG es el que hay que mandar a la imprenta, porque no
        se pixela por grande que se ponga. Llevan el logo en el centro: aun así se leen, porque el código se genera con corrección alta de
        errores. Comprueba siempre con el móvil antes de mandar a imprimir.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {targets.map((t) => (
          <div key={t.key} className={`${card} flex flex-col items-center text-center`}>
            <div className="flex size-44 items-center justify-center rounded-[16px] border border-line bg-white p-2">
              {pngs[t.key] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pngs[t.key]} alt={`QR de ${t.label}`} className="h-full w-full" />
              ) : (
                <span className="text-xs text-ink-3">Generando…</span>
              )}
            </div>

            <h2 className="mt-4 font-serif text-lg font-bold">{t.label}</h2>
            <p className="mt-1 text-xs text-ink-3">{t.hint}</p>
            <code className="mt-2 block max-w-full truncate rounded-full bg-surface-sunken px-3 py-1 text-[0.7rem] text-ink-2">{t.url}</code>

            <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={!pngs[t.key]}
                onClick={() => descargar(`qr-${t.key}.png`, pngs[t.key])}
                className={`${btn} inline-flex items-center gap-1.5`}
              >
                <Download className="size-4" /> PNG
              </button>
              <button type="button" onClick={() => bajarSvg(t)} className={`${btnGhost} inline-flex items-center gap-1.5`}>
                <Download className="size-4" /> SVG
              </button>
              <button type="button" onClick={() => copiar(t)} className={`${btnGhost} inline-flex items-center gap-1.5`}>
                {copiado === t.key ? <Check className="size-4" /> : <Copy className="size-4" />} Enlace
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
