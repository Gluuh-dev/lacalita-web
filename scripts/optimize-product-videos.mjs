import {execFile as execFileCallback} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdir, readFile, stat, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createClient} from '@supabase/supabase-js';

const execFile = promisify(execFileCallback);
const root = process.cwd();

async function loadLocalEnv() {
  const content = await readFile(path.join(root, '.env.local'), 'utf8');
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const split = line.indexOf('=');
    if (split < 1) continue;
    const key = line.slice(0, split).trim();
    let value = line.slice(split + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function safeName(value) {
  return String(value || 'producto')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

async function bytes(file) {
  return (await stat(file)).size;
}

async function download(url, destination) {
  try {
    if ((await bytes(destination)) > 0) return;
  } catch {
    // Todavía no existe.
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Descarga HTTP ${response.status}`);
  await writeFile(destination, Buffer.from(await response.arrayBuffer()));
}

async function probe(file) {
  const {stdout} = await execFile('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height:format=duration',
    '-of', 'json',
    file
  ]);
  const result = JSON.parse(stdout);
  return {
    durationSeconds: Number(result.format?.duration || 0),
    width: Number(result.streams?.[0]?.width || 0),
    height: Number(result.streams?.[0]?.height || 0)
  };
}

async function optimize(source, destination) {
  await execFile('ffmpeg', [
    '-hide_banner',
    '-loglevel', 'error',
    '-y',
    '-i', source,
    '-map', '0:v:0',
    '-an',
    '-vf', "scale=w='min(720,iw)':h=-2",
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-crf', '30',
    '-maxrate', '1800k',
    '-bufsize', '3600k',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    destination
  ], {maxBuffer: 10 * 1024 * 1024});
}

await loadLocalEnv();
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!supabaseUrl || !publishableKey) throw new Error('Falta la configuración pública de Supabase en .env.local');

const cliArgs = process.argv.slice(2).filter((arg) => arg !== '--');
const outputRoot = path.resolve(cliArgs[0] || path.join(tmpdir(), 'lacalita-product-videos'));
const originalsDir = path.join(outputRoot, 'originals');
const optimizedDir = path.join(outputRoot, 'optimized');
await Promise.all([mkdir(originalsDir, {recursive: true}), mkdir(optimizedDir, {recursive: true})]);

const supabase = createClient(supabaseUrl, publishableKey, {auth: {persistSession: false}});
const {data, error} = await supabase
  .from('products')
  .select('id,slug,video')
  .not('video', 'is', null)
  .order('slug');
if (error) throw error;

const products = (data || []).filter((product) => typeof product.video === 'string' && product.video.startsWith('https://'));
const manifest = [];

for (let index = 0; index < products.length; index++) {
  const product = products[index];
  const base = `${safeName(product.slug)}-${String(product.id).slice(0, 8)}`;
  const original = path.join(originalsDir, `${base}.mp4`);
  const optimized = path.join(optimizedDir, `${base}.mp4`);
  process.stdout.write(`[${index + 1}/${products.length}] ${product.slug}... `);
  await download(product.video, original);
  await optimize(original, optimized);
  const [sourceBytes, optimizedBytes, metadata] = await Promise.all([bytes(original), bytes(optimized), probe(optimized)]);
  const savedPercent = sourceBytes ? Math.round((1 - optimizedBytes / sourceBytes) * 1000) / 10 : 0;
  manifest.push({
    productId: product.id,
    slug: product.slug,
    sourceUrl: product.video,
    optimizedFile: optimized,
    sourceBytes,
    optimizedBytes,
    savedPercent,
    ...metadata
  });
  process.stdout.write(`${(sourceBytes / 1048576).toFixed(2)} MB -> ${(optimizedBytes / 1048576).toFixed(2)} MB (${savedPercent}% menos)\n`);
}

const sourceTotal = manifest.reduce((sum, item) => sum + item.sourceBytes, 0);
const optimizedTotal = manifest.reduce((sum, item) => sum + item.optimizedBytes, 0);
const report = {
  generatedAt: new Date().toISOString(),
  outputRoot,
  videos: manifest.length,
  sourceTotalBytes: sourceTotal,
  optimizedTotalBytes: optimizedTotal,
  savedPercent: sourceTotal ? Math.round((1 - optimizedTotal / sourceTotal) * 1000) / 10 : 0,
  items: manifest
};
await writeFile(path.join(outputRoot, 'manifest.json'), `${JSON.stringify(report, null, 2)}\n`);

console.log(`TOTAL: ${(sourceTotal / 1048576).toFixed(2)} MB -> ${(optimizedTotal / 1048576).toFixed(2)} MB (${report.savedPercent}% menos)`);
console.log(`Preparado en: ${outputRoot}`);
