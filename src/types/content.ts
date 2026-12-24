export type EventSolutionSlug =
  | "virtual"
  | "in-person"
  | "hybrid"
  | "webinars"
  | "networking"
  | "sponsorships";

export interface EventSolution {
  slug: EventSolutionSlug;
  title: string;
  shortLabel: string;
  tagline: string;
  description: string;
  image: string;
  highlights: string[];
  metricLabel: string;
  metricValue: string;
}

export interface PlatformFeature {
  id: string;
  category:
    | "Venues"
    | "Engagement"
    | "Networking"
    | "Management"
    | "Monetization"
    | "Reporting";
  title: string;
  description: string;
  iconName:
    | "Box"
    | "Sparkles"
    | "MessageSquare"
    | "Users"
    | "Handshake"
    | "Sliders"
    | "Award"
    | "BarChart3"
    | "Smartphone"
    | "Video"
    | "ShieldCheck"
    | "CalendarClock";
  bullets: string[];
}

export interface VenueSpace {
  id: "lobby" | "exhibit-hall" | "auditorium" | "single-stand" | "networking";
  label: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  capabilities: string[];
}

export interface IndustryCategory {
  id: string;
  label: string;
  summary: string;
  solutions: {
    title: string;
    description: string;
    iconImage?: string;
    iconName:
      | "Store"
      | "Presentation"
      | "LayoutGrid"
      | "Rocket"
      | "Utensils"
      | "Car"
      | "GraduationCap"
      | "Building2"
      | "Briefcase"
      | "Users";
  }[];
}

export interface PricingTier {
  id: "standard" | "essential" | "enterprise";
  name: string;
  monthlyPriceGbp: number;
  unitLabel: string;
  visitorLimit: string;
  badge?: string;
  description: string;
  featured?: boolean;
  ctaLabel: string;
  features: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: "Virtual Venues" | "Hybrid" | "Exhibition" | "Networking" | "Broadcast";
  image: string;
  caption: string;
  aspect?: "wide" | "standard";
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: "Engagement" | "Virtual Exhibitions" | "Hybrid Strategy" | "Product Guides";
  publishedAt: string;
  readTime: string;
  author: {
    name: string;
    role: string;
  };
  coverImage: string;
  featured?: boolean;
  tags: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  context: string;
  avatar?: string;
}

export interface OfficeLocation {
  id: string;
  region: string;
  city: string;
  address: string[];
  timezone: string;
}
