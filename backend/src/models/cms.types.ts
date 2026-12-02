export interface CmsTestimonial {
  id: string;
  quote: string;
  author: string;
  indent?: boolean;
}

export interface CmsTeamMember {
  id: string;
  name: string;
  role: string;
  title: string;
  page: 'servicios' | 'terapias' | 'programas';
  bio: string;
  image: string;
  defaultImageKey?: string;
}

export interface CmsServiceItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  durationLabel?: string;
  priceEur?: number;
  priceLine?: string;
  ctaLabel: string;
  calendlyUrl?: string;
  image: string;
  defaultImageKey?: string;
  layout: 'text-left' | 'image-left';
}

export interface CmsTherapyItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  durationLine: string;
  priceLine: string;
  durationLabel: string;
  priceEur: number;
  ctaLabel: string;
  calendlyUrl?: string;
  image: string;
  defaultImageKey?: string;
  layout: 'text-left' | 'image-left';
  overlayClass?: string;
  titleClass?: string;
}

export interface CmsProgramItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  featured?: boolean;
  leftHeading?: string;
  paragraphs: string[];
  modality: string;
  duration: string;
  priceEur: number;
  priceDisplay: string;
  includesTitle: string;
  includes: string[];
  extraContentLabel?: string;
  extraContentText?: string;
  ctaLabel: string;
  image: string;
  defaultImageKey?: string;
  darkOverlay?: boolean;
}

export interface CmsProductInclude {
  label?: string;
  text: string;
}

export interface CmsProductItem {
  id: string;
  slug: string;
  title: string;
  priceEur: number;
  priceDisplay: string;
  shippingNote: string;
  description: string;
  image: string;
  defaultImageKey?: string;
  includes: CmsProductInclude[];
}

export interface CmsLegalSection {
  id: string;
  heading?: string;
  body: string;
}

export interface CmsLegalPage {
  title: string;
  sections: CmsLegalSection[];
}

export interface CmsContent {
  version: number;
  updatedAt: string;
  site: {
    brandName: string;
    nav: {
      servicios: string;
      terapias: string;
      programas: string;
      productos: string;
      experiencias: string;
    };
    footer: {
      contactHeading: string;
      whatsappLabel: string;
      whatsappUrl: string;
      email: string;
      followHeading: string;
      instagramLabel: string;
      instagramUrl: string;
      legalNoticeLabel: string;
      privacyLabel: string;
      termsLabel: string;
      cookiesLabel: string;
      creditsLabel: string;
      creditsUrl: string;
    };
  };
  home: {
    heroBgImage: string;
    myceliumBgImage: string;
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroSubtitle: string;
    heroCtaLabel: string;
    heroCtaLink: string;
    manifestoHeading: string;
    manifestoSubtitle: string;
    manifestoBody: string;
    teamHeading: string;
    teamLinkLabel: string;
    teamLinkTo: string;
    reviewsHeading: string;
    reviewsBgImage: string;
    testimonials: CmsTestimonial[];
    newsletterHeading: string;
    newsletterSubtitle: string;
    newsletterPlaceholder: string;
    newsletterCtaLabel: string;
  };
  team: CmsTeamMember[];
  servicios: {
    backgroundImage: string;
    items: CmsServiceItem[];
  };
  terapias: {
    backgroundImage: string;
    items: CmsTherapyItem[];
  };
  programas: {
    backgroundImage: string;
    items: CmsProgramItem[];
  };
  productos: {
    heroBgImage: string;
    heroTitle: string;
    heroSubtitle: string;
    addToCartLabel: string;
    includesHeading: string;
    items: CmsProductItem[];
  };
  experiencias: {
    backgroundImage: string;
    heading: string;
    paragraphs: string[];
    emailPlaceholder: string;
    ctaLabel: string;
    successMessage: string;
  };
  legal: {
    avisoLegal: CmsLegalPage;
    politicaPrivacidad: CmsLegalPage;
    terminosCondiciones: CmsLegalPage;
    politicaCookies: CmsLegalPage;
  };
}

export interface SubmissionRecords {
  newsletter: Array<{
    id: string;
    email: string;
    createdAt: string;
  }>;
  waitlist: Array<{
    id: string;
    fullName: string;
    email: string;
    experienceSlug?: string;
    createdAt: string;
  }>;
  inquiries: Array<{
    id: string;
    serviceIdOrSlug: string;
    fullName: string;
    email: string;
    companyName?: string;
    phone?: string;
    message: string;
    calendlyUrl: string;
    createdAt: string;
  }>;
}
