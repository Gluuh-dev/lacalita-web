// Palabra gigante de fondo (SABORES, EVENTOS, PLATOS…): solo el contorno, en un
// hilo del color de la tinta al 7 %. Nada de relleno ni de relieve.
// `center`: en móvil se centra en el bloque y el título le pasa por encima, así
// no ocupa alto propio. De sm en adelante vuelve a colgar de arriba, que ahí hay
// altura de sobra.
export default function Watermark({
  word,
  className = '',
  dark = false,
  center = false
}: {
  word: string;
  className?: string;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <span
      aria-hidden
      // -z-10: al fondo del todo, por detrás también de las palmeras y demás
      // adornos. El contenedor debe aislar el apilado (`isolate`).
      className={`lc-outline pointer-events-none absolute left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap font-serif font-extrabold leading-none ${center ? 'top-1/2 -translate-y-1/2 sm:top-8 sm:translate-y-0' : 'top-8'} ${className}`}
      style={{
        fontSize: '15vw',
        WebkitTextStroke: `1px color-mix(in srgb, ${dark ? '#fff' : 'var(--ink)'} 7%, transparent)`,
        color: 'transparent'
      }}
    >
      {word.toUpperCase()}
    </span>
  );
}
