import { Storefront } from '@/components/storefront';
import { HomeFeatured } from '@/components/home-featured';
import { CategoryShowcase } from '@/components/category-showcase';
import { pageMetadata } from '@/lib/seo';

const homepageTitle = 'SolarHome Energy Backup | Solar, Battery & Backup Power';
const homepageDescription = 'Shop solar panels, home batteries, portable power stations, and whole-home backup systems with clear specifications and planning support.';
const homepageSocial = pageMetadata({ title: homepageTitle, description: homepageDescription, path: '/' });

export const metadata = {
  ...homepageSocial,
  // Keep the browser title and social title identical so shared links carry
  // the company name even when a platform ignores og:site_name.
  title: { absolute: 'SolarHome Energy Backup | Solar, Battery & Backup Power' },
  openGraph: {
    ...homepageSocial.openGraph,
    title: homepageTitle,
  },
  twitter: {
    ...homepageSocial.twitter,
    title: homepageTitle,
  },
};


export default function HomePage() {
  return <><Storefront /><CategoryShowcase /><HomeFeatured /></>;
}
