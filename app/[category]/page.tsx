import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryPage } from '@/components/category-page';
import { categoryBySlug, storefrontCategories } from '@/lib/catalog/categories';
import { approvedCatalog } from '@/lib/catalog/products';
import { pageMetadata, siteUrl } from '@/lib/seo';

type Params = { params: Promise<{ category: string }> };

export const dynamicParams = false;

/** One page per storefront category, at /{slug} (lib/catalog/categories.ts). */
export function generateStaticParams() {
  return storefrontCategories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const category = categoryBySlug((await params).category);
  if (!category) return {};
  const image = approvedCatalog.find((product) => product.category === category.label)?.galleryImageUrls?.[0];
  return pageMetadata({
    title: category.metaTitle,
    description: category.metaDescription,
    path: category.href,
    image: image ? { url: new URL(image, siteUrl).href, alt: `${category.label} products at SolarHome Energy Backup` } : undefined,
  });
}

export default async function CategoryRoute({ params }: Params) {
  const category = categoryBySlug((await params).category);
  if (!category) notFound();
  return <CategoryPage category={category} />;
}
