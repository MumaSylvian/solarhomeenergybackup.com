import type { Metadata } from 'next';
import Link from 'next/link';
import { approvedCatalog } from '@/lib/catalog/products';
import { pageMetadata, jsonLd, siteUrl } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Portable Power, Solar Kits & Backup Equipment Buying Guides',
  description:
    'Compare portable power stations, solar kits, home batteries, soft starters, and transfer equipment by capacity, output, compatibility, and use case.',
  path: '/priority-guides',
});

const priorities = [
  {
    title: 'EcoFlow River 3 Plus portable power station',
    intent: 'Portable power for camping, travel, and outage essentials',
    category: '/portable-power',
    match: /river 3 plus/i,
  },
  {
    title: 'EcoFlow Smart Home Panel 3',
    intent: 'Home integration and transfer equipment planning',
    category: '/home-integration',
    match: /smart home panel 3/i,
  },
  {
    title: 'Anker SOLIX S2000 portable power station',
    intent: 'High-capacity portable backup and appliance loads',
    category: '/portable-power',
    match: /s2000.*portable power|portable power.*s2000/i,
  },
  {
    title: 'Solar kits and charging equipment',
    intent: 'Pair panels with storage for longer outage runtime',
    category: '/solar-panels',
    match: /solar kit|solar panel/i,
  },
  {
    title: 'Soft starters for AC and HVAC units',
    intent: 'Reduce compressor startup demand on backup power',
    category: '/home-integration',
    match: /soft.?start|soft starter/i,
  },
  {
    title: 'Generator transfer switches and smart panels',
    intent: 'Connect backup equipment to selected home circuits safely',
    category: '/home-integration',
    match: /transfer switch|smart panel|inlet box/i,
  },
];

const productFor = (pattern: RegExp) =>
  approvedCatalog.find((product) => pattern.test(`${product.name} ${product.category}`));

export default function PriorityGuidesPage() {
  const items = priorities.map((priority) => ({ ...priority, product: productFor(priority.match) }));
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/priority-guides#page`,
    name: 'Priority backup power buying guides',
    url: `${siteUrl}/priority-guides`,
    description: metadata.description,
    isPartOf: { '@id': `${siteUrl}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: item.product ? `${siteUrl}/products/${item.product.slug}` : `${siteUrl}${item.category}`,
      })),
    },
  };

  return (
    <main className="page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <header>
        <p className="eyebrow">Buying guides</p>
        <h1>Start with the equipment people search for most.</h1>
        <p>
          These focused starting points connect real catalog products with the questions that matter before you buy: output, capacity, runtime, compatibility, and installation.
        </p>
      </header>
      <section aria-labelledby="priority-products">
        <h2 id="priority-products">Priority products and categories</h2>
        <div className="blog-list">
          {items.map((item) => (
            <article key={item.title}>
              <p className="eyebrow">{item.intent}</p>
              <h3>{item.title}</h3>
              <p>
                {item.product
                  ? `${item.product.brand} ${item.product.name} is available to review with its current specifications, price, availability, and gallery.`
                  : 'Browse the current category and compare the specifications before choosing a model.'}
              </p>
              <a className="blog-read" href={item.product ? `/products/${item.product.slug}` : item.category}>
                {item.product ? 'View the product' : 'Browse the category'} →
              </a>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="supporting-guides">
        <h2 id="supporting-guides">Useful planning guides</h2>
        <ul>
          <li><Link href="/blog/how-to-size-a-home-battery-backup">How to size a home battery backup</Link></li>
          <li><Link href="/blog/portable-power-station-vs-gas-generator">Portable power station vs. generator</Link></li>
          <li><Link href="/blog/charge-a-power-station-with-solar-panels">How to charge a power station with solar panels</Link></li>
          <li><Link href="/compliance">Compatibility and compliance documents</Link></li>
        </ul>
      </section>
    </main>
  );
}
