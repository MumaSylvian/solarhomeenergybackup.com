import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetail } from '@/components/product-detail';
import { approvedCatalog, bySlug } from '@/lib/catalog/products';
import { storefrontCategories } from '@/lib/catalog/categories';
import { conditionOf, isInStock, schemaCondition, stockSource } from '@/lib/catalog/offer';
import { overviewFor, productMetaDescription } from '@/lib/catalog/overview';
import { postsForCategory } from '@/lib/blog/posts';
import { copyFor } from '@/lib/catalog/product-copy';
import { FLAT_DELIVERY_FEE, INTERNATIONAL_COUNTRY_CODES } from '@/lib/commerce';
import { ProductCard } from '@/components/storefront';
import type { CatalogProduct } from '@/lib/catalog/types';
import { brandHrefFor } from '@/lib/catalog/brands';

const siteUrl = 'https://www.solarhomenergybackup.com';

const seoTitle = (name: string) => (name.length <= 60 ? name : `${name.slice(0, 57).replace(/\s+\S*$/, '')}…`);

const seoKeywordsFor = (product: CatalogProduct) => {
  const categoryKeywords: Record<CatalogProduct['category'], string[]> = {
    // Search Console and Semrush demand clusters, kept as natural category
    // variants rather than keyword stuffing. These terms are applied to every
    // product in the category through the shared product metadata template.
    'Portable power': ['portable power station', 'backup power', 'portable power station for home backup', 'portable power station for camping'],
    Batteries: ['home battery backup', 'battery storage', 'solar battery storage'],
    'Whole-home backup': ['whole-home backup', 'home backup power', 'whole-home backup system'],
    'Solar panels': ['solar panels', 'solar power system', 'solar kits'],
    'Home integration': ['backup power integration', 'smart home panel', 'transfer switch'],
    'EV chargers': ['EV charger', 'home EV charging'],
    Accessories: ['backup power accessories', 'generator input adapter'],
    Dishwashers: ['dishwasher'],
    Freezers: ['freezer'],
    Refrigerators: ['refrigerator'],
    'Washers & Dryers': ['washer dryer'],
  };
  return [...new Set([product.name, product.brand, ...categoryKeywords[product.category]])].filter(Boolean).join(', ');
};

// One imported listing used a generic phrase as its SKU. Keep the catalog data
// intact for shoppers, but expose a stable unique identifier to product schema.
const schemaSkuFor = (product: CatalogProduct) => {
  const raw = product.id === 'catalog-527' ? product.id : product.sku || product.model || product.id;
  // Merchant listings reject control characters and some supplier punctuation
  // in SKU values. Keep the visible SKU untouched, but expose a stable,
  // schema-safe identifier to Google.
  const normalized = String(raw)
    .trim()
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || product.id;
};

type Params = { params: Promise<{ slug: string }> };

/** Supplier records stay on the server; the page only needs the product. */
const withoutSupplierData = <T extends { supplierOffers?: unknown }>({
  supplierOffers: _supplierOffers,
  ...product
}: T) => product;

export const dynamicParams = false;

/**
 * Four other products from the same category: same brand first, then the
 * closest in price, skipping listings with the same name.
 */
const relatedTo = (product: CatalogProduct) => {
  const price = product.retailPrice ?? 0;
  const distance = (other: CatalogProduct) => Math.abs((other.retailPrice ?? 0) - price);
  // Colour and pack variants share a base name ("… Power Station | 600W (Glacier Blue)");
  // show at most one of each, and none of this product's own variants.
  const base = (item: CatalogProduct) => item.name.replace(/\([^)]*\)/g, '').split(/[|,]/)[0].trim().toLowerCase();
  const seen = new Set([base(product)]);
  return approvedCatalog
    .filter((other) => other.category === product.category && other.id !== product.id && other.retailPrice != null)
    .sort((left, right) =>
      Number(right.brand === product.brand) - Number(left.brand === product.brand) || distance(left) - distance(right),
    )
    .filter((other) => !seen.has(base(other)) && seen.add(base(other)))
    .slice(0, 4);
};

/** Title and link only; the full guide text would bloat every product page. */
const guideFor = (category: string) => {
  const post = postsForCategory(category)[0];
  return post ? { slug: post.slug, title: post.title } : undefined;
};

/**
 * Keep product structured data useful for imported listings as well as
 * hand-written products. The imported refrigerator copy is often a short
 * teaser, while rawSpecifications contains the manufacturer detail Google
 * needs to understand the appliance.
 */
const catalogDescriptionFor = (product: CatalogProduct) => {
  const written = copyFor(product.id)?.intro;
  if (written) return written;
  const details = product.rawSpecifications?.trim() || product.shortDescription?.trim() || '';
  const specs = Object.entries(product.specifications ?? {})
    .filter(([, value]) => value != null && String(value).trim())
    .map(([key, value]) => `${key}: ${String(value).trim()}`)
    .join('; ');
  return [overviewFor(product), details, specs ? `Specifications: ${specs}` : '']
    .filter(Boolean)
    .join(' ')
    .trim();
};

export function generateStaticParams() {
  return approvedCatalog.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = bySlug((await params).slug);
  if (!product) return {};
  const written = copyFor(product.id)?.intro;
  const description = written
    ? written.length > 155
      ? `${written.slice(0, 155).replace(/\s+\S*$/, '')}…`
      : written
    : productMetaDescription(product);
  // Keep metadata self-contained during static export. A supplier-hosted
  // fallback can be unavailable to the prerender worker even when the
  // storefront has a self-hosted gallery; structured data below still lists
  // every resolved gallery image.
  const image = product.galleryImageUrls?.[0];
  const metadataImage = image ? new URL(image, siteUrl).href : `${siteUrl}/business-location-social.png`;
  return {
    title: seoTitle(product.name),
    description,
    keywords: seoKeywordsFor(product),
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: 'website',
      url: `${siteUrl}/products/${product.slug}`,
      title: seoTitle(product.name),
      description,
      images: [{ url: metadataImage, alt: `${product.name} product photo` }],
    },
    twitter: { card: 'summary_large_image', title: seoTitle(product.name), description, images: [metadataImage] },
  };
}

export default async function ProductPage({ params }: Params) {
  const product = bySlug((await params).slug);
  if (!product) notFound();

  const url = `${siteUrl}/products/${product.slug}`;
  const related = relatedTo(product);
  // Condition and availability come from data, never constants: a "new" or
  // "in stock" claim that contradicts the listing is a Merchant Center
  // misrepresentation risk.
  const condition = schemaCondition[conditionOf(product)];
  const stock = stockSource(product);
  const inStock = stock !== null;
  const category = storefrontCategories.find(
    (item) => item.label === product.category,
  );
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      // Give Google the same useful product summary shoppers see on the page.
      // Imported appliance listings do not have hand-written copy entries, so
      // falling back to the catalog description avoids sending a bare
      // "listed in our category" sentence to Merchant Center.
      description: catalogDescriptionFor(product),
      // Self-hosted photos are site-relative; structured data needs absolute URLs.
      image: product.galleryImageUrls?.length
        ? product.galleryImageUrls.map((image) => new URL(image, siteUrl).href)
        : undefined,
      sku: schemaSkuFor(product),
      mpn: product.model || undefined,
      category: product.category,
      brand: product.brand
        ? { '@type': 'Brand', name: product.brand }
        : undefined,
      itemCondition: condition,
      offers:
        product.retailPrice !== null && product.retailPrice !== undefined
          ? {
              '@type': 'Offer',
              url,
              price: product.retailPrice.toFixed(2),
              priceCurrency: 'USD',
              availability: inStock ? 'https://schema.org/InStock' : undefined,
              itemCondition: condition,
              seller: { '@id': `${siteUrl}/#organization` },
              // From the Shipping & Delivery Policy: free delivery to every
              // supported market, with one-day handling and 2–7-day transit.
              shippingDetails: [
                {
                  '@type': 'OfferShippingDetails',
                  shippingRate: { '@type': 'MonetaryAmount', value: FLAT_DELIVERY_FEE.toFixed(2), currency: 'USD' },
                  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
                  deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 1, unitCode: 'DAY' },
                    transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 7, unitCode: 'DAY' },
                  },
                },
                ...INTERNATIONAL_COUNTRY_CODES.map((addressCountry) => ({
                  '@type': 'OfferShippingDetails',
                  shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'USD' },
                  shippingDestination: { '@type': 'DefinedRegion', addressCountry },
                  deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 1, unitCode: 'DAY' },
                    transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 7, unitCode: 'DAY' },
                  },
                })),
              ],
              hasMerchantReturnPolicy: { '@id': `${siteUrl}/#return-policy` },
            }
          : undefined,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: 'Home', item: siteUrl },
        category && {
          name: category.label,
          item: `${siteUrl}${category.href}`,
        },
        { name: product.name, item: url },
      ]
        .filter(Boolean)
        .map((entry, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          ...entry,
        })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <ProductDetail
        product={withoutSupplierData(product)}
        inStock={inStock}
        stock={stock}
        overview={overviewFor(product)}
        copy={copyFor(product.id)}
        guide={guideFor(product.category)}
        brandHref={brandHrefFor(product.brand)}
      >
        {related.length > 0 && category && (
          <section className="related-products" aria-labelledby="related-products">
            <h2 id="related-products">More in {category.label.toLowerCase()}</h2>
            <div className="shop-products">
              {related.map((other) => (
                <ProductCard
                  key={other.id}
                  id={other.id}
                  slug={other.slug}
                  name={other.name}
                  brand={other.brand}
                  category={other.category}
                  shortDescription={copyFor(other.id)?.intro ?? other.shortDescription}
                  sourcePrice={other.sourcePrice}
                  retailPrice={other.retailPrice}
                  imageUrl={other.sourceImageUrl}
                  sourceImageUrl={other.sourceDetailImageUrl}
                  galleryImageUrls={other.galleryImageUrls}
                  output={other.continuousOutputWatts}
                  capacity={other.batteryCapacityWh}
                  voltage={other.acVoltage}
                  inStock={isInStock(other)}
                />
              ))}
            </div>
            <p>
              <a href={category.href}>See all {category.label.toLowerCase()}</a>
            </p>
          </section>
        )}
      </ProductDetail>
    </>
  );
}
