import {setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {getProduct, getSauces, getMenu} from '@/lib/queries';
import {tx} from '@/lib/localize';
import {altLanguages} from '@/lib/site';
import ProductDetail from '@/components/product-detail';
import {relatedFor} from '@/lib/related';

export const revalidate = 300;

// Generation on first request lets new products use ISR without a new deploy.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({params}: {params: Promise<{locale: string; producto: string}>}) {
  const {locale, producto} = await params;
  const data = await getProduct(producto);
  if (!data) return {};
  const title = `${tx(data.product.name, locale)} · La Calita Burger`;
  const description = data.product.description ? tx(data.product.description, locale) : undefined;
  return {
    title,
    description,
    alternates: altLanguages(`/burguer/carta/${producto}`, locale),
    openGraph: {title, description, images: data.product.image ? [data.product.image] : undefined}
  };
}

export default async function Page({params}: {params: Promise<{locale: string; producto: string}>}) {
  const {locale, producto} = await params;
  setRequestLocale(locale);
  const [data, sauces, menu] = await Promise.all([getProduct(producto), getSauces('hamburgueseria'), getMenu('hamburgueseria')]);
  if (!data) notFound();
  const related = relatedFor(menu?.categories ?? [], data.product);
  return <ProductDetail product={data.product} menuSlug="hamburgueseria" theme={data.theme} sauces={sauces} related={related} />;
}
