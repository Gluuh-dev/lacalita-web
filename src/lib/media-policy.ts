import {fmtBytes} from './format-bytes';

// Los nombres subidos incluyen fecha + sufijo aleatorio, por lo que son
// inmutables. El navegador puede conservarlos un año sin servir contenido viejo.
export const MEDIA_CACHE_CONTROL = String(60 * 60 * 24 * 365);

// Por encima de 6 MB Supabase recomienda una subida reanudable. En esta web los
// clips son cortos y sin sonido: si pesan más, deben optimizarse antes de subir.
export const MAX_VIDEO_UPLOAD_BYTES = 6 * 1024 * 1024;

export function videoUploadProblem(file: Pick<File, 'name' | 'size' | 'type'>): string | null {
  const isMp4 = file.type === 'video/mp4' || /\.mp4$/i.test(file.name);
  if (!isMp4) return 'El vídeo debe estar en formato MP4.';
  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    return `El vídeo pesa ${fmtBytes(file.size)}. El máximo es ${fmtBytes(MAX_VIDEO_UPLOAD_BYTES)} para no disparar el consumo.`;
  }
  return null;
}
