import type { Metadata } from 'next';
import { business } from './business';

export const siteUrl = 'https://www.solarhomenergybackup.com';
export const siteName = 'SolarHome Energy Backup';
export const siteDescription =
  'Shop solar panels, batteries, portable power stations, and whole-home backup equipment with clear specifications and practical planning support.';
export const defaultOgImage = {
  url: '/business-location-social.png',
  width: 1200,
  height: 630,
  alt: 'SolarHome Energy Backup business location in Baton Rouge, Louisiana',
};

/** WhatsApp is the published support channel (see lib/commerce.ts). */
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'OnlineStore',
  '@id': `${siteUrl}/#organization`,
  name: siteName,
  legalName: business.legalName,
  alternateName: business.tradingName,
  url: siteUrl,
  email: business.email,
  telephone: business.phoneE164,
  address: {
    '@type': 'PostalAddress',
    streetAddress: business.streetAddress,
    addressLocality: business.locality,
    addressRegion: business.region,
    postalCode: business.postalCode,
    addressCountry: business.country,
  },
  logo: `${siteUrl}/solarhome-energy-backup-logo.png`,
  image: `${siteUrl}${defaultOgImage.url}`,
  description: siteDescription,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    telephone: business.phoneE164,
    email: business.email,
    availableLanguage: ['English'],
    hoursAvailable: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '17:00',
    },
  },
  // From the Return & Refund Policy (effective September 26, 2026): 30 days
  // from delivery, customer pays standard return shipping, no restocking fee.
  hasMerchantReturnPolicy: {
    '@type': 'MerchantReturnPolicy',
    '@id': `${siteUrl}/#return-policy`,
    // The storefront publishes the same 30-day return policy for every
    // supported market; keep structured data aligned with the customer-facing
    // returns page and Merchant feed destinations.
    applicableCountry: ['US', 'GB', 'CA', 'AU', 'FR'],
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 30,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
    merchantReturnLink: `${siteUrl}/returns`,
  },
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  name: siteName,
  url: siteUrl,
  publisher: { '@id': `${siteUrl}/#organization` },
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/shop?search={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

/** Serializes JSON-LD safely for a <script> tag. */
export const jsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, '\\u003c');

type PageSeo = {
  /** Page title; the root layout appends " | SolarHome Energy Backup". */
  title: string;
  /** 120–155 characters: what the page answers or offers. */
  description: string;
  /** Path beginning with "/", used for the self-referencing canonical. */
  path: string;
  /** Optional page-specific image for social previews. */
  image?: { url: string; alt: string; width?: number; height?: number };
  /** Keep utility pages (cart, invoice, admin) out of search results. */
  noindex?: boolean;
};

/**
 * Every indexable page needs its own title, description, and self-referencing
 * canonical. Without this, pages inherit the root layout's values and search
 * engines treat them as duplicates of the homepage.
 */
export function pageMetadata({
  title,
  description,
  path,
  noindex,
  image,
}: PageSeo): Metadata {
  const url = `${siteUrl}${path === '/' ? '' : path}`;
  const socialImage = image ?? defaultOgImage;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url,
      siteName,
      title,
      description,
      images: [socialImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage.url],
    },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}
