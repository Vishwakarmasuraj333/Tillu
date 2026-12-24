import type {
  BlogPost,
  EventSolution,
  GalleryItem,
  IndustryCategory,
  OfficeLocation,
  PlatformFeature,
  PricingTier,
  Testimonial,
  VenueSpace,
} from "@/types/content";

export const TILLU_CONTACT = {
  email: "hello@tillu.co.uk",
  phone: "+44 (0) 23 8097 0305",
  phoneHref: "tel:+442380970305",
  primaryAddress: "Cumberland House, Grosvenor Square, Southampton SO15 2BG, United Kingdom",
};

export const OFFICE_LOCATIONS: OfficeLocation[] = [
  {
    id: "southampton",
    region: "United Kingdom",
    city: "Southampton HQ",
    address: [
      "Cumberland House, Grosvenor Square",
      "Southampton SO15 2BG",
      "United Kingdom",
    ],
    timezone: "GMT / BST",
  },
  {
    id: "basingstoke",
    region: "United Kingdom",
    city: "Basingstoke Office",
    address: ["Slington House", "Basingstoke RG24 8PH", "United Kingdom"],
    timezone: "GMT / BST",
  },
  {
    id: "india",
    region: "Asia-Pacific",
    city: "Thane, India",
    address: [
      "Row House 20, Old Golden Nest, Phase-III",
      "Mira Bhayandar Road, Bhayandar-East",
      "Thane 401105, Maharashtra, India",
    ],
    timezone: "IST",
  },
];

export const CORE_PILLARS: {
  slug: "hybrid" | "in-person" | "virtual";
  title: string;
  description: string;
  image: string;
  points: string[];
}[] = [
  {
    slug: "hybrid",
    title: "Hybrid Events",
    description:
      "Introducing Tillu Mobile Event App and Hybrid Event Platform: Elevating Engagement for Both In-Person and Virtual Participants",
    image: "/official/hybrid-event.jpg",
    points: [
      "Live stream keynotes directly from stage to remote rooms",
      "Shared agendas, live polls and Q&A across both audiences",
      "Unified exhibitor dashboards and attendee reporting",
    ],
  },
  {
    slug: "in-person",
    title: "In-Person Events",
    description:
      "Elevate the management of your physical events and create exceptional attendee experiences with the cutting-edge Tillu In-Person Events Technology.",
    image: "/official/in-person.webp",
    points: [
      "Companion mobile event app for live floor navigation",
      "Real-time session feedback, polls and speaker Q&A",
      "Digital brochure downloads and booth lead tracking",
    ],
  },
  {
    slug: "virtual",
    title: "Virtual Events",
    description:
      "Experience a wealth of features, full project support, and global outreach for diverse online events with the industry’s leading virtual event pioneer.",
    image: "/official/virtual-events.webp",
    points: [
      "Custom 3D-style Lobby, Exhibit Hall and Auditorium",
      "1-on-1 video calls, Flyzoo chat and Zoom meeting rooms",
      "Email & SMS OTP secure registration and access control",
    ],
  },
];

export const HOME_SLIDER_SOLUTIONS: {
  slug: string;
  title: string;
  description: string;
  image: string;
  metricLabel: string;
  metricValue: string;
  href: string;
}[] = [
  {
    slug: "webinars",
    title: "Webinar",
    description:
      "Revitalize webinars: Say goodbye to fatigue. Create interactive sessions with live polls, Q&A, and more for an engaging audience experience.",
    image: "/official/slider-webinar.jpg",
    metricLabel: "Interaction",
    metricValue: "Real-Time",
    href: "/features#webinars",
  },
  {
    slug: "virtual",
    title: "Virtual Environment",
    description:
      "Transport your event audience to a virtual venue, offering an immersive experience that replicates the physical setting.",
    image: "/official/slider-environment.png",
    metricLabel: "Max Tier Capacity",
    metricValue: "2,000+",
    href: "/features#virtual",
  },
  {
    slug: "networking",
    title: "Networking & Matchmaking",
    description:
      "Act as a networking matchmaker, enabling attendees to broaden connections through impactful features.",
    image: "/official/slider-networking.png",
    metricLabel: "Connections",
    metricValue: "1:1 & Group",
    href: "/features#networking",
  },
  {
    slug: "sponsorships",
    title: "Event Sponsorships",
    description:
      "Provide event partners with exposure through our customizable sponsorship features, maximizing visibility opportunities.",
    image: "/official/slider-sponsorship.png",
    metricLabel: "Visibility",
    metricValue: "Customizable",
    href: "/features#sponsorships",
  },
];

export const EVENT_SOLUTIONS: EventSolution[] = [
  {
    slug: "virtual",
    title: "Virtual Events",
    shortLabel: "Virtual",
    tagline: "Immersive life-like digital venues without geographic limits.",
    description:
      "Host online conferences, trade shows, job fairs and virtual museums inside customizable venues that replicate the presence and clarity of a flagship physical space.",
    image: "/official/slider-environment.png",
    highlights: [
      "Lobby, Auditorium & Exhibit Hall templates",
      "Asset & video spot configuration",
      "Dedicated project support team",
    ],
    metricLabel: "Max Tier Capacity",
    metricValue: "2,000+",
  },
  {
    slug: "in-person",
    title: "In-Person Events",
    shortLabel: "In-Person",
    tagline: "Coordinate physical floors with intelligent mobile technology.",
    description:
      "Streamline onsite registration, session agendas, exhibitor showcases and real-time audience polling from one cohesive enterprise control layer.",
    image: "/official/in-person.webp",
    highlights: [
      "Branded companion mobile event app",
      "Instant polling & audience feedback",
      "Centralized exhibitor & stall tools",
    ],
    metricLabel: "Channels",
    metricValue: "Unified",
  },
  {
    slug: "hybrid",
    title: "Hybrid Events",
    shortLabel: "Hybrid",
    tagline: "One seamless experience for every room and time zone.",
    description:
      "Bridge physical auditoriums with worldwide virtual participants using synchronized live streams, interactive chat, meeting schedulers and cross-channel reporting.",
    image: "/official/hybrid-event.jpg",
    highlights: [
      "YouTube & Zoom live stream delivery",
      "Cross-channel Q&A and networking",
      "Single analytics & reporting view",
    ],
    metricLabel: "Format",
    metricValue: "3-in-1",
  },
  {
    slug: "webinars",
    title: "Webinars",
    shortLabel: "Webinars",
    tagline: "Replace passive broadcasts with active audience sessions.",
    description:
      "Eliminate webinar fatigue through dynamic agendas, live polling, moderated Q&A, feedback forms and instant organizer support chat built right into the stage view.",
    image: "/official/slider-webinar.jpg",
    highlights: [
      "Live polls & structured Q&A",
      "Dynamic agenda management",
      "Embedded organizer support chat",
    ],
    metricLabel: "Interaction",
    metricValue: "Real-Time",
  },
  {
    slug: "networking",
    title: "Networking & Matchmaking",
    shortLabel: "Networking",
    tagline: "Turn attendance into qualified conversations and meetings.",
    description:
      "Connect attendees, buyers and exhibitors through dedicated networking rooms, Flyzoo group chat, 1-on-1 video calls, Calendly integration and meeting request tracking.",
    image: "/official/slider-networking.png",
    highlights: [
      "Calendly & meeting scheduler built in",
      "1-on-1 voice & video exhibitor calls",
      "Private meeting rooms & group chats",
    ],
    metricLabel: "Connections",
    metricValue: "1:1 & Group",
  },
  {
    slug: "sponsorships",
    title: "Event Sponsorships",
    shortLabel: "Sponsorships",
    tagline: "High-visibility brand placements with measurable ROI.",
    description:
      "Give sponsors and exhibitors customizable booths, branded video spots, downloadable brochures, sales team portals and detailed visitor interaction reports.",
    image: "/official/slider-sponsorship.png",
    highlights: [
      "Configurable booth size, colors & assets",
      "Brochure download & booth user reports",
      "Stall sales team management",
    ],
    metricLabel: "Visibility",
    metricValue: "Customizable",
  },
];

export const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    id: "virtual-venues",
    category: "Venues",
    title: "Immersive Virtual Environments",
    description:
      "Transport attendees into cohesive virtual lobbies, auditoriums, exhibit halls and branded single stands tailored to your event identity.",
    iconName: "Box",
    bullets: [
      "Customizable Lobby, Exhibit Hall & Auditorium templates",
      "Configurable asset spots and embedded video locations",
      "Branded booth sizes, colors and photo galleries",
    ],
  },
  {
    id: "attendee-engagement",
    category: "Engagement",
    title: "Live Polls, Q&A & Feedback",
    description:
      "Keep remote and onsite participants involved with real-time interaction tools woven directly into sessions and webinar stages.",
    iconName: "Sparkles",
    bullets: [
      "Instant live polling with downloadable reports",
      "Session feedback & moderated comment feeds",
      "Interactive photobooth and gamification options",
    ],
  },
  {
    id: "live-chat-support",
    category: "Engagement",
    title: "Webinars & Live Streaming",
    description:
      "Deliver keynote broadcasts and panel discussions using familiar streaming infrastructure backed by responsive organizer support chat.",
    iconName: "Video",
    bullets: [
      "YouTube and Zoom meeting link integrations",
      "Dynamic multi-track agenda management",
      "Direct support chat with event organizers",
    ],
  },
  {
    id: "networking-tools",
    category: "Networking",
    title: "Networking Lounges & Calls",
    description:
      "Facilitate spontaneous and scheduled conversations between delegates, speakers and exhibitor representatives.",
    iconName: "Users",
    bullets: [
      "Flyzoo chat integration for group rooms",
      "1-on-1 voice and video calls with exhibitors",
      "Dedicated private meeting spaces",
    ],
  },
  {
    id: "matchmaking-scheduling",
    category: "Networking",
    title: "Matchmaking & Scheduling",
    description:
      "Help buyers and suppliers book productive meetings ahead of time and track every meeting request in one centralized dashboard.",
    iconName: "CalendarClock",
    bullets: [
      "Integrated meeting scheduler workflows",
      "Native Calendly booking integration",
      "Actionable meeting request reporting",
    ],
  },
  {
    id: "event-management",
    category: "Management",
    title: "End-to-End Event Management",
    description:
      "Control registrations, dynamic agendas, exhibitor onboarding and stall sales teams from a single structured organizer interface.",
    iconName: "Sliders",
    bullets: [
      "Custom registration and login forms",
      "Manage exhibitors, stalls & sales teams",
      "Centralized digital asset & agency library",
    ],
  },
  {
    id: "sponsor-visibility",
    category: "Monetization",
    title: "Sponsor & Exhibitor Visibility",
    description:
      "Maximize partner value with dedicated exhibition spaces, configurable visual spots and measurable brochure engagement.",
    iconName: "Award",
    bullets: [
      "High-impact sponsor branding across venues",
      "Downloadable sales collateral & brochures",
      "Booth user and interaction audit logs",
    ],
  },
  {
    id: "reporting-analytics",
    category: "Reporting",
    title: "Comprehensive Event Reporting",
    description:
      "Measure every touchpoint after go-live with structured reports covering attendance, engagement, exhibitor activity and meetings.",
    iconName: "BarChart3",
    bullets: [
      "Visitor, feedback & polling reports",
      "Brochure download & booth user exports",
      "Exhibitor and meeting request summaries",
    ],
  },
  {
    id: "mobile-event-app",
    category: "Venues",
    title: "Hybrid Mobile Event App",
    description:
      "Extend every hybrid and in-person conference into attendees' pockets for seamless schedule tracking and cross-channel engagement.",
    iconName: "Smartphone",
    bullets: [
      "Synchronized schedules & session alerts",
      "Onsite and remote attendee connectivity",
      "Direct access to exhibitor stands and polls",
    ],
  },
  {
    id: "secure-access",
    category: "Management",
    title: "Email & SMS OTP Access",
    description:
      "Protect invite-only corporate summits and paid expos with streamlined verification and reliable client login flows.",
    iconName: "ShieldCheck",
    bullets: [
      "Email and SMS one-time password verification",
      "Dedicated client and exhibitor login portals",
      "Custom registration validation fields",
    ],
  },
  {
    id: "organizer-support",
    category: "Engagement",
    title: "Organizer Support Chat",
    description:
      "Pair dependable technology with dedicated human guidance from early concept through live broadcast execution.",
    iconName: "MessageSquare",
    bullets: [
      "In-event support chat for attendees",
      "Experienced project onboarding guidance",
      "Reliable live-day troubleshooting",
    ],
  },
  {
    id: "partner-matchmaking",
    category: "Monetization",
    title: "Exhibitor Lead Capture",
    description:
      "Enable stall sales teams to qualify incoming visitors, schedule follow-ups and download clear post-event lead reports.",
    iconName: "Handshake",
    bullets: [
      "Stall-level sales team access management",
      "Integrated meeting & call follow-up logs",
      "Clear post-event ROI reporting exports",
    ],
  },
];

export const VENUE_SPACES: VenueSpace[] = [
  {
    id: "lobby",
    label: "Lobby",
    title: "Grand Virtual Lobby",
    subtitle: "First impressions engineered for scale.",
    description:
      "Welcome global attendees into an architectural digital atrium with intuitive wayfinding to auditoriums, exhibit halls, agendas and organizer support chat.",
    image: "/official/venue-lobby.png",
    capabilities: [
      "Custom brand graphics & welcome videos",
      "Direct portals to halls, agenda & helpdesk",
      "Sponsor placement & highlight banners",
    ],
  },
  {
    id: "exhibit-hall",
    label: "Exhibit Hall",
    title: "Interactive Exhibit Hall",
    subtitle: "Curated discovery across every partner stand.",
    description:
      "Showcase multiple exhibitors inside a spacious digital floor where attendees browse categories, enter booths, download brochures and launch instant conversations.",
    image: "/official/venue-exhibit-hall.png",
    capabilities: [
      "Scalable stand layouts & booth customization",
      "Exhibitor directory with sales team presence",
      "Live traffic & brochure download tracking",
    ],
  },
  {
    id: "auditorium",
    label: "Auditorium",
    title: "Keynote Auditorium",
    subtitle: "Broadcast-grade clarity with interactive depth.",
    description:
      "Host live keynotes, panels and hybrid broadcasts supported by dynamic agendas, live polling, moderated Q&A and instant session feedback forms.",
    image: "/official/venue-auditorium.png",
    capabilities: [
      "YouTube & Zoom stream integration",
      "Synchronized live polls & audience Q&A",
      "Session feedback & speaker spotlighting",
    ],
  },
  {
    id: "single-stand",
    label: "Single Stand",
    title: "Branded Exhibitor Stand",
    subtitle: "A dedicated showroom built to convert.",
    description:
      "Equip sponsors with configurable stands displaying product videos, downloadable PDFs, photo galleries, Calendly schedulers and direct 1-on-1 video calls.",
    image: "/official/venue-single-stand.png",
    capabilities: [
      "Configurable asset & video display spots",
      "Brochure downloads & booth user logs",
      "1-on-1 meeting scheduling & sales chat",
    ],
  },
  {
    id: "networking",
    label: "Networking",
    title: "Networking & Matchmaking Lounge",
    subtitle: "Purposeful rooms for real business outcomes.",
    description:
      "Move beyond passive watching with dedicated conversation spaces, Flyzoo group chats, scheduled buyer-supplier calls and private meeting rooms.",
    image: "/official/venue-networking.png",
    capabilities: [
      "Group rooms & private 1-on-1 video calls",
      "Calendly-powered meeting coordination",
      "Meeting request & connection reporting",
    ],
  },
];

export const INDUSTRY_CATEGORIES: IndustryCategory[] = [
  {
    id: "tradeshows",
    label: "Tradeshows & Conferences",
    summary:
      "Connect global industry peers, share ideas and foster meaningful conversations.",
    solutions: [
      {
        title: "Virtual Trade Show Platform",
        description: "Help businesses drive more sales leads",
        iconName: "Store",
        iconImage: "/official/icon-tradeshow.png",
      },
      {
        title: "Virtual Conference Platform",
        description: "Connect like minded people from around the globe",
        iconName: "Presentation",
        iconImage: "/official/icon-conference.png",
      },
      {
        title: "Virtual Exhibition Platform",
        description: "Spark interest for exhibitor products and services",
        iconName: "LayoutGrid",
        iconImage: "/official/icon-exhibition.png",
      },
      {
        title: "Virtual Product Launch Platform",
        description: "Sell to Global Markets with a Virtual Product Launch",
        iconName: "Rocket",
        iconImage: "/official/icon-product-launch.png",
      },
      {
        title: "Virtual Food Show Platform",
        description: "Access Global Buyers & Suppliers at a Virtual Food Show",
        iconName: "Utensils",
        iconImage: "/official/icon-food-show.png",
      },
      {
        title: "Virtual Auto Show Platform",
        description: "Rev Up Demand Generation With a Virtual Motor Show",
        iconName: "Car",
        iconImage: "/official/icon-motor-show.png",
      },
    ],
  },
  {
    id: "education",
    label: "Education",
    summary:
      "Engage, delight and educate your global audience with virtual university events.",
    solutions: [
      {
        title: "Virtual University Job Platform",
        description: "Connect Students and Employers With a Virtual University Job Fair",
        iconName: "Briefcase",
        iconImage: "/official/icon-tradeshow.png",
      },
      {
        title: "Virtual Open Day Platform",
        description: "Attract Admission Applications With a Virtual Open Day",
        iconName: "GraduationCap",
        iconImage: "/official/icon-conference.png",
      },
      {
        title: "Virtual Education Platform",
        description: "Connect Schools and Students with a Virtual Education Fair",
        iconName: "Presentation",
        iconImage: "/official/icon-exhibition.png",
      },
      {
        title: "Virtual Graduation Platform",
        description: "Celebrate Your Students with a Virtual Graduation Ceremony",
        iconName: "LayoutGrid",
        iconImage: "/official/icon-tradeshow.png",
      },
      {
        title: "Virtual Alumni Networking Platform",
        description: "Connect Your Alumni Worldwide with a Virtual Alumni Networking Event",
        iconName: "Users",
        iconImage: "/official/icon-conference.png",
      },
      {
        title: "Virtual Housing Fair Platform",
        description: "Help Students Find Accommodations Easily with a Virtual Housing Fair",
        iconName: "Building2",
        iconImage: "/official/icon-exhibition.png",
      },
    ],
  },
  {
    id: "recruitment",
    label: "Recruitment & HR",
    summary:
      "Streamline the hiring process with our virtual career and job fairs for recruiters.",
    solutions: [
      {
        title: "Virtual Career Platform",
        description: "Engage Top Talent with a Virtual Career Fair",
        iconName: "Briefcase",
        iconImage: "/official/icon-tradeshow.png",
      },
      {
        title: "Virtual Job Platform",
        description: "Help Organizations Find Top Talent With a Virtual Job Fair",
        iconName: "Users",
        iconImage: "/official/icon-conference.png",
      },
      {
        title: "Virtual Diversity Hiring Fair Platform",
        description: "Attract the Right Talent With a Virtual Diversity Hiring Fair",
        iconName: "Building2",
        iconImage: "/official/icon-conference.png",
      },
    ],
  },
  {
    id: "internal",
    label: "Internal Events",
    summary:
      "Educate and empower your employees with our virtual events for organizations.",
    solutions: [
      {
        title: "Virtual Onboarding Fair",
        description: "Set Your New Employees Up for Success With a Virtual Onboarding Fair",
        iconName: "Rocket",
        iconImage: "/official/icon-tradeshow.png",
      },
      {
        title: "Virtual Benefits Fair Platform",
        description: "Educate Employees About Benefits with a Virtual Benefits Fair",
        iconName: "Building2",
        iconImage: "/official/icon-conference.png",
      },
      {
        title: "Virtual Food Show Platform",
        description: "Access Global Buyers & Suppliers at a Virtual Food Show",
        iconName: "Utensils",
        iconImage: "/official/icon-conference.png",
      },
    ],
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "standard",
    name: "Standard",
    monthlyPriceGbp: 99,
    unitLabel: "per stand / month",
    visitorLimit: "Max 500 visitors",
    description:
      "Ideal for focused conferences, launches and smaller branded online events hosted by Tillu.",
    ctaLabel: "Contact Us",
    features: [
      "Per stand per month",
      "Max 500 visitors",
      "Registration",
      "Login",
      "Client Login",
      "Manage Event",
      "Event template (Lobby and Auditorium)",
      "Manage Agenda",
      "Feedback/Comment",
      "Email OTP Login",
      "SMS OTP Login",
      "Live Polls",
      "Support chat with organiser",
      "Manage Assets",
      "Configure Asset Spots",
      "Configure Video Spots",
      "Manage Photo Gallery",
      "Manage Agency",
      "Customise registration form",
      "Customise login form",
    ],
  },
  {
    id: "essential",
    name: "Essential",
    monthlyPriceGbp: 199,
    unitLabel: "per stand / month",
    visitorLimit: "Max 1,000 visitors",
    badge: "Most Popular",
    featured: true,
    description:
      "Built for growing trade shows and exhibitions with full exhibitor, booth and reporting tools.",
    ctaLabel: "Contact Us",
    features: [
      "Per stand per month",
      "Max 1000 visitors",
      "Registration",
      "Login",
      "Client Login",
      "Manage Event",
      "Event template (Lobby and Auditorium)",
      "Manage Agenda",
      "Feedback/Comment",
      "Email OTP Login",
      "SMS OTP Login",
      "Live Polls",
      "Support chat with organiser",
      "Manage Assets",
      "Configure Asset Spots",
      "Configure Video Spots",
      "Manage Photo Gallery",
      "Manage Agency",
      "Customise registration form",
      "Customise login form",
      "Manage Exhibitors",
      "Manage Stalls",
      "Manage Stall sales team",
      "Configure Exhibitor Spot",
      "Change spot Size/Color",
      "Photobooth",
      "Flyzoo chat integration (V-O, V-E, V-V)",
      "Zoom Meeting Link",
      "Visitor Report",
      "Feedback Report",
      "Polling Report",
      "Exhibitor Brochure Download Report",
      "Exhibitor Meeting Request Report",
      "Exhibitor Booth Total Users Report",
      "Calendly Integration",
      "Meeting Scheduler",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyPriceGbp: 299,
    unitLabel: "per stand / month",
    visitorLimit: "Max 2,000 visitors",
    description:
      "Complete flagship experience adding interactive games, multi-platform streaming and full networking rooms.",
    ctaLabel: "Contact Us",
    features: [
      "Per stand per month",
      "Max 2000 visitors",
      "Registration",
      "Login",
      "Client Login",
      "Manage Event",
      "Event template (Lobby and Auditorium)",
      "Manage Agenda",
      "Feedback/Comment",
      "Email OTP Login",
      "SMS OTP Login",
      "Live Polls",
      "Support chat with organiser",
      "Manage Assets",
      "Configure Asset Spots",
      "Configure Video Spots",
      "Manage Photo Gallery",
      "Manage Agency",
      "Customise registration form",
      "Customise login form",
      "Manage Exhibitors",
      "Manage Stalls",
      "Manage Stall sales team",
      "Configure Exhibitor Spot",
      "Change spot Size/Color",
      "Photobooth",
      "Flyzoo chat integration (V-O, V-E, V-V)",
      "Zoom Meeting Link",
      "Visitor Report",
      "Feedback Report",
      "Polling Report",
      "Exhibitor Brochure Download Report",
      "Exhibitor Meeting Request Report",
      "Exhibitor Booth Total Users Report",
      "Calendly Integration",
      "Meeting Scheduler",
      "5 Games",
      "YouTube/Video/Zoom Live Streaming",
      "Networking Rooms",
      "Group chat in Networking",
      "Group Video Calls",
      "1-1 Video Call with Exhibitor",
    ],
  },
];

export const SELF_MANAGED_PRICING_TIERS: PricingTier[] = [
  {
    id: "standard",
    name: "Standard",
    monthlyPriceGbp: 10000,
    unitLabel: "One time cost for V1.0",
    visitorLimit: "Self-Managed Deployment",
    description:
      "Deploy Tillu V1.0 under your own branding and domain with core virtual venue, registration and live engagement tools.",
    ctaLabel: "Contact Us",
    features: [
      "One time cost for V1.0",
      "Customer Branding with domain",
      "Registration",
      "Login",
      "Client Login",
      "Manage Event",
      "Event template (Lobby and Auditorium)",
      "Manage Agenda",
      "Feedback/Comment",
      "Email OTP Login",
      "SMS OTP Login",
      "Live Polls",
      "Support chat with organiser",
      "Manage Assets",
      "Configure Asset Spots",
      "Configure Video Spots",
      "Manage Photo Gallery",
      "Manage Agency",
      "Customise registration form",
      "Customise login form",
    ],
  },
  {
    id: "essential",
    name: "Essential",
    monthlyPriceGbp: 20000,
    unitLabel: "One time cost for V1.0",
    visitorLimit: "Self-Managed Deployment",
    badge: "Most Popular",
    featured: true,
    description:
      "Full self-managed V1.0 edition adding exhibitor stalls, Flyzoo chat, Zoom links, reporting and meeting scheduling.",
    ctaLabel: "Contact Us",
    features: [
      "One time cost for V1.0",
      "Customer Branding with domain",
      "Registration",
      "Login",
      "Client Login",
      "Manage Event",
      "Event template (Lobby and Auditorium)",
      "Manage Agenda",
      "Feedback/Comment",
      "Email OTP Login",
      "SMS OTP Login",
      "Live Polls",
      "Support chat with organiser",
      "Manage Assets",
      "Configure Asset Spots",
      "Configure Video Spots",
      "Manage Photo Gallery",
      "Manage Agency",
      "Customise registration form",
      "Customise login form",
      "Manage Exhibitors",
      "Manage Stalls",
      "Manage Stall sales team",
      "Configure Exhibitor Spot",
      "Change spot Size/Color",
      "Photobooth",
      "Flyzoo chat integration (V-O, V-E, V-V)",
      "Zoom Meeting Link",
      "Visitor Report",
      "Feedback Report",
      "Polling Report",
      "Exhibitor Brochure Download Report",
      "Exhibitor Meeting Request Report",
      "Exhibitor Booth Total Users Report",
      "Calendly Integration",
      "Meeting Schedular",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyPriceGbp: 30000,
    unitLabel: "One time cost for V1.0",
    visitorLimit: "Self-Managed Deployment",
    description:
      "Complete flagship self-managed V1.0 platform with 5 games, multi-platform live streaming, networking rooms and video calling.",
    ctaLabel: "Contact Us",
    features: [
      "One time cost for V1.0",
      "Customer Branding with domain",
      "Registration",
      "Login",
      "Client Login",
      "Manage Event",
      "Event template (Lobby and Auditorium)",
      "Manage Agenda",
      "Feedback/Comment",
      "Email OTP Login",
      "SMS OTP Login",
      "Live Polls",
      "Support chat with organiser",
      "Manage Assets",
      "Configure Asset Spots",
      "Configure Video Spots",
      "Manage Photo Gallery",
      "Manage Agency",
      "Customise registration form",
      "Customise login form",
      "Manage Exhibitors",
      "Manage Stalls",
      "Manage Stall sales team",
      "Configure Exhibitor Spot",
      "Change spot Size/Color",
      "Photobooth",
      "Flyzoo chat integration (V-O, V-E, V-V)",
      "Zoom Meeting Link",
      "Visitor Report",
      "Feedback Report",
      "Polling Report",
      "Exhibitor Brochure Download Report",
      "Exhibitor Meeting Request Report",
      "Exhibitor Booth Total Users Report",
      "Calendly Integration",
      "Configure Exhibitor Spot",
      "Meeting Schedular",
      "5 Games",
      "Youtube/Video/Zoom Live Streaming",
      "Networking Rooms",
      "Group chat in Networking",
      "Group Video Calls",
      "1-1Video Call with Exhibitor",
    ],
  },
];

export const FEATURE_TOUR_TABS: {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  sidebarStep: string;
  highlights: string[];
}[] = [
  {
    id: "3d-environment",
    label: "3D Environment",
    title: "3D Environment",
    description:
      "Find qualified leads and reach out to a bigger audience by showcasing your products virtually, engaging customers with powerful interactive options.",
    image: "/official/venue-exhibit-hall.png",
    sidebarStep: "Configure Lobby",
    highlights: [
      "Event Summary, Lobby & Child Hall setup",
      "Configure Spots, Assets & Agenda visually",
      "Direct Enter Show attendee experience",
    ],
  },
  {
    id: "chat-poll-qa",
    label: "Chat, Poll and Q&A",
    title: "Chat, Poll and Q&A",
    description:
      "Keep audiences actively involved throughout keynotes and webinars with live polls, feedback/comments, Flyzoo chat integration and organizer support chat.",
    image: "/official/slider-webinar.jpg",
    sidebarStep: "Configure Spots",
    highlights: [
      "Real-time Live Polls with downloadable Polling Report",
      "Session feedback & moderated comment streams",
      "Flyzoo chat integration (V-O, V-E, V-V)",
    ],
  },
  {
    id: "dynamic-agenda",
    label: "Dynamic Agenda",
    title: "Dynamic Agenda",
    description:
      "Publish clear, structured multi-track schedules inside your Lobby and Auditorium templates so delegates never miss keynotes, panels or launches.",
    image: "/official/venue-auditorium.png",
    sidebarStep: "Configure Agenda",
    highlights: [
      "Live agenda editing from the organizer portal",
      "Direct links from sessions to streams & Zoom rooms",
      "Synchronized schedules across virtual & hybrid mobile app",
    ],
  },
  {
    id: "networking-zone",
    label: "Networking Zone",
    title: "Networking Zone",
    description:
      "Turn casual visits into meaningful business connections with dedicated networking rooms, group chat spaces and Calendly-enabled meeting scheduling.",
    image: "/official/slider-networking.png",
    sidebarStep: "Configure Child",
    highlights: [
      "Dedicated Networking Rooms & group chat",
      "Meeting Scheduler & Calendly Integration",
      "Exhibitor Meeting Request Reports",
    ],
  },
  {
    id: "private-meetings",
    label: "Private Meeting Rooms",
    title: "Private Meeting Rooms",
    description:
      "Equip exhibitors and buyers with structured private spaces for confidential product demos, recruitment interviews and partner negotiations.",
    image: "/official/venue-single-stand.png",
    sidebarStep: "Configure Assets",
    highlights: [
      "Zoom Meeting Link integration per stand",
      "Stall sales team access management",
      "Follow-up tracking through booth reports",
    ],
  },
  {
    id: "voice-video-call",
    label: "Voice & Video Call",
    title: "Voice & Video Call",
    description:
      "Bridge distance naturally with built-in 1-on-1 exhibitor video calls, group video calls and multi-platform YouTube/Video/Zoom live streaming.",
    image: "/official/hybrid-event.jpg",
    sidebarStep: "Enter Show",
    highlights: [
      "1-1 Video Call with Exhibitor (Enterprise tier)",
      "Group Video Calls in Networking rooms",
      "YouTube / Video / Zoom Live Streaming",
    ],
  },
  {
    id: "easy-navigation",
    label: "Easy Navigation",
    title: "Easy Navigation",
    description:
      "Guide attendees effortlessly from Email/SMS OTP login into the Lobby, Exhibit Hall, Auditorium, Photobooth and 5 interactive games without confusion.",
    image: "/official/venue-lobby.png",
    sidebarStep: "Event Summary",
    highlights: [
      "Customisable registration & login forms",
      "Fast Email OTP & SMS OTP secure sign-in",
      "Intuitive bottom-bar venue navigation",
    ],
  },
];

export const PRICING_COMPARISON_ROWS: {
  feature: string;
  standard: boolean | string;
  essential: boolean | string;
  enterprise: boolean | string;
}[] = [
  { feature: "Visitor capacity", standard: "Max 500", essential: "Max 1,000", enterprise: "Max 2,000" },
  { feature: "Registration, Login & Client Login", standard: true, essential: true, enterprise: true },
  { feature: "Event template (Lobby & Auditorium)", standard: true, essential: true, enterprise: true },
  { feature: "Email & SMS OTP Login", standard: true, essential: true, enterprise: true },
  { feature: "Manage Agenda, Live Polls & Feedback", standard: true, essential: true, enterprise: true },
  { feature: "Manage Assets, Video Spots & Photo Gallery", standard: true, essential: true, enterprise: true },
  { feature: "Customise registration & login forms", standard: true, essential: true, enterprise: true },
  { feature: "Manage Exhibitors, Stalls & Sales Team", standard: false, essential: true, enterprise: true },
  { feature: "Configure Exhibitor Spot (Size/Color)", standard: false, essential: true, enterprise: true },
  { feature: "Photobooth", standard: false, essential: true, enterprise: true },
  { feature: "Flyzoo chat integration (V-O, V-E, V-V)", standard: false, essential: true, enterprise: true },
  { feature: "Zoom Meeting Link", standard: false, essential: true, enterprise: true },
  { feature: "Calendly Integration & Meeting Scheduler", standard: false, essential: true, enterprise: true },
  { feature: "Visitor, Feedback, Polling & Brochure Reports", standard: false, essential: true, enterprise: true },
  { feature: "Meeting Request & Booth Total Users Reports", standard: false, essential: true, enterprise: true },
  { feature: "5 Interactive Games", standard: false, essential: false, enterprise: true },
  { feature: "YouTube / Video / Zoom Live Streaming", standard: false, essential: false, enterprise: true },
  { feature: "Networking Rooms & Group Chat", standard: false, essential: false, enterprise: true },
  { feature: "Group Video Calls & 1-1 Exhibitor Video Call", standard: false, essential: false, enterprise: true },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Plan & Configure",
    description:
      "Define your event format—virtual, hybrid or in-person—customize registration forms, configure Lobby and Auditorium venues, and map your agenda.",
  },
  {
    step: "02",
    title: "Onboard Exhibitors & Sponsors",
    description:
      "Empower partner stalls with customizable booths, video spots, downloadable brochures, Calendly links and dedicated sales team logins.",
  },
  {
    step: "03",
    title: "Engage Live Audiences",
    description:
      "Run keynote streams, interactive webinars, live polls, Q&A, group chats and 1-on-1 networking calls supported by responsive organizer chat.",
  },
  {
    step: "04",
    title: "Measure Post-Event Impact",
    description:
      "Export clear visitor, polling, feedback, brochure download, booth user and meeting request reports to prove ROI and sharpen your next event.",
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g-lobby",
    title: "Architectural Grand Lobby",
    category: "Virtual Venues",
    image: "/official/gallery-lobby.jpg",
    caption: "Customizable welcome atrium guiding global delegates across halls and stages.",
    aspect: "wide",
  },
  {
    id: "g-streamy",
    title: "Streamy Flagship Lobby",
    category: "Virtual Venues",
    image: "/official/gallery-streamy-lobby.jpg",
    caption: "Interactive 3D virtual atrium connecting attendees to keynotes and stands.",
  },
  {
    id: "g-auditorium",
    title: "Keynote Auditorium Stage",
    category: "Broadcast",
    image: "/official/gallery-auditorium.png",
    caption: "Synchronized live streaming stage integrated with polls, Q&A and feedback.",
  },
  {
    id: "g-sponsor-room",
    title: "Sponsor & Exhibitor Lounge",
    category: "Exhibition",
    image: "/official/gallery-sponsor-room.png",
    caption: "Dedicated sponsor room built for high-visibility branding and buyer meetings.",
    aspect: "wide",
  },
  {
    id: "g-exhibit",
    title: "Illuminated Exhibit Hall",
    category: "Exhibition",
    image: "/official/venue-exhibit-hall.png",
    caption: "Structured digital floorplan hosting branded booths and downloadable assets.",
  },
  {
    id: "g-stand",
    title: "Branded Exhibitor Stand",
    category: "Exhibition",
    image: "/official/venue-single-stand.png",
    caption: "Dedicated sponsor showroom with video spots, brochures and 1-on-1 calls.",
  },
  {
    id: "g-networking",
    title: "Networking & Matchmaking Lounge",
    category: "Networking",
    image: "/official/slider-networking.png",
    caption: "Focused conversation spaces supporting Flyzoo chat and scheduled video calls.",
  },
  {
    id: "g-webinar",
    title: "Interactive Webinar Control",
    category: "Broadcast",
    image: "/official/slider-webinar.jpg",
    caption: "Designed to eliminate webinar fatigue through continuous audience interaction.",
  },
  {
    id: "g-museum",
    title: "Immersive Virtual Museum",
    category: "Virtual Venues",
    image: "/images/venue-virtual-museum.jpg",
    caption: "Panoramic digital exhibition atrium with luminous particle installations and guided visitor flow.",
    aspect: "wide",
  },
  {
    id: "g-hybrid",
    title: "Connected Hybrid Conference",
    category: "Hybrid",
    image: "/official/hybrid-event.jpg",
    caption: "Bridging live onsite audiences with worldwide remote delegates in real time.",
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "10-tips-for-hosting-successful-online-events-that-drive-engagement",
    title: "10 Tips for Hosting Successful Online Events That Drive Engagement",
    excerpt:
      "As the digital landscape continues to evolve, online events have become an indispensable tool for businesses to connect with their audience, showcase their expertise, and foster meaningful interactions.",
    category: "Engagement",
    publishedAt: "2025-11-18",
    readTime: "7 min read",
    author: {
      name: "Tillu Editorial Team",
      role: "Event Strategy & Platform Specialists",
    },
    coverImage: "/official/blog-1.png",
    featured: true,
    tags: ["Engagement", "Webinars", "Live Polls", "Virtual Venues"],
    sections: [
      {
        heading: "Design for participation, not passive viewing",
        paragraphs: [
          "The most common reason virtual events lose momentum is treating them like one-way video broadcasts. Modern attendees expect clear navigation, immediate visual structure and natural moments to contribute.",
          "Start by organizing your event around intuitive spaces—a focused Lobby, a distraction-free Auditorium and an interactive Exhibit Hall—so participants always know where to go next.",
        ],
        bullets: [
          "Schedule live polls inside the first ten minutes of each session to set an interactive rhythm.",
          "Keep keynote blocks concise and reserve structured time for moderated Q&A.",
          "Publish a dynamic agenda with clear session descriptions and speaker transitions.",
        ],
      },
      {
        heading: "Remove friction from access and support",
        paragraphs: [
          "Every extra password reset or broken link costs attendance. Streamlined registration forms paired with Email or SMS OTP verification let confirmed delegates step into your venue quickly and securely.",
          "Pair smooth entry with visible organizer support chat. Knowing real assistance is one click away keeps both attendees and first-time exhibitors confident throughout live day.",
        ],
      },
      {
        heading: "Turn content into measurable conversations",
        paragraphs: [
          "High engagement continues after the applause ends. Make brochures, product videos and Calendly booking links effortless to discover inside every single stand.",
          "After the event closes, review visitor, polling, feedback and brochure-download reports together so you can demonstrate clear value to stakeholders and sponsors.",
        ],
      },
    ],
  },
  {
    slug: "why-businesses-in-london-are-embracing-virtual-exhibitions",
    title: "Why Businesses in London Are Embracing Virtual Exhibitions",
    excerpt:
      "In the bustling city of London, businesses have always been quick to adapt to new technologies and trends.",
    category: "Virtual Exhibitions",
    publishedAt: "2025-10-04",
    readTime: "6 min read",
    author: {
      name: "Tillu Editorial Team",
      role: "UK Market Insights",
    },
    coverImage: "/official/blog-2.png",
    tags: ["London", "Virtual Exhibitions", "UK Events", "ROI"],
    sections: [
      {
        heading: "Global reach without travel bottlenecks",
        paragraphs: [
          "London has always attracted international commerce, yet travel costs, visa timelines and busy executive calendars frequently limit how many overseas buyers can attend in person.",
          "Virtual exhibitions extend a UK flagship event across Europe, the Middle East, Asia-Pacific and North America simultaneously—allowing exhibitors to hold 1-on-1 conversations with qualified prospects who could never have flown in.",
        ],
      },
      {
        heading: "Transparent analytics for sponsors and exhibitors",
        paragraphs: [
          "In a physical hall, measuring booth interest often stops at business card counts. Digital exhibitions capture structured visibility: booth visits, brochure downloads, poll participation and meeting requests.",
        ],
        bullets: [
          "Customizable booth sizing and branding aligned with sponsorship tiers.",
          "Direct 1-on-1 video calls and scheduled Calendly appointments.",
          "Clear downloadable post-event reports for every sales team.",
        ],
      },
      {
        heading: "Speed, agility and lower operational footprint",
        paragraphs: [
          "Organizers can configure virtual spaces, update digital assets and launch new product showcases in a fraction of traditional build schedules—while dramatically lowering travel and physical fabrication waste.",
        ],
      },
    ],
  },
  {
    slug: "the-future-of-trade-shows-hybrid-events-and-their-benefits",
    title: "The Future of Trade Shows: Hybrid Events and Their Benefits",
    excerpt:
      "Trade shows have long been a cornerstone for businesses looking to showcase their products, network with industry leaders, and engage with potential customers.",
    category: "Hybrid Strategy",
    publishedAt: "2025-08-22",
    readTime: "8 min read",
    author: {
      name: "Tillu Editorial Team",
      role: "Hybrid Architecture",
    },
    coverImage: "/official/blog-3-full.png",
    tags: ["Hybrid Events", "Trade Shows", "Mobile App", "Matchmaking"],
    sections: [
      {
        heading: "Uniting the room and the screen",
        paragraphs: [
          "Hybrid events are no longer a fallback plan—they are the strategic blueprint for modern trade shows. Physical gatherings deliver unmatched energy and spontaneous encounters, while digital extensions multiply reach and lifespan.",
          "When both channels share one agenda, one polling layer and one reporting engine, organizers avoid running two disconnected events under one brand.",
        ],
      },
      {
        heading: "Core advantages of a unified hybrid model",
        paragraphs: [
          "Leading organizers deploy hybrid architecture to protect sponsor ROI, serve diverse audience preferences and build lasting year-round communities.",
        ],
        bullets: [
          "Greater total attendance across regional and remote segments.",
          "Higher sponsor value through physical presence plus digital asset visibility.",
          "Richer post-event insight combining live feedback with digital interaction logs.",
          "Resilient event continuity regardless of travel or scheduling disruptions.",
        ],
      },
      {
        heading: "Planning a balanced experience from day one",
        paragraphs: [
          "Successful hybrid trade shows consider remote and onsite journeys in parallel—equipping floor delegates with a responsive mobile event app while ensuring online visitors enjoy reliable streams, chat rooms and scheduled exhibitor meetings.",
        ],
      },
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "lisa-taylor-stone",
    quote:
      "Attending the event was an incredible experience. The speakers were inspiring, the networking was invaluable, and the overall atmosphere was electric. It's a reminder of the unique power of in-person events in today's digital age. Can't wait for the next one!",
    author: "Lisa Taylor-Stone",
    role: "Development Cooperation and Resource Mobilization",
    context: "In-Person Event",
    avatar: "/official/avatar-lisa.png",
  },
  {
    id: "ian-bruce",
    quote:
      "Attending the virtual event was a fantastic experience! The online platform was user-friendly, sessions were top-notch, and networking opportunities were surprisingly engaging. Kudos to the organizers for a job well done!",
    author: "Ian Bruce",
    role: "Event Coordinator and School Account Manager",
    context: "Virtual Event",
    avatar: "/official/avatar-ian.png",
  },
  {
    id: "jennifer-abraham",
    quote:
      "Attending the hybrid event was a revelation! The seamless integration of virtual and in-person experiences created convenience without compromising engagement. It felt like I was right there, thanks to top-notch live streams and interactive sessions. Kudos to the organizers for revolutionizing event experiences!",
    author: "Jennifer Abraham",
    role: "Professor and Technical Chair",
    context: "Hybrid Event",
    avatar: "/official/avatar-jennifer.png",
  },
];

export const ABOUT_VISUAL_HIGHLIGHTS = [
  {
    id: "lobbies",
    title: "Attractive 3D Virtual Lobbies",
    description:
      "Welcome your attendees with a stunning animated virtual lobby.",
    image: "/official/venue-lobby.png",
  },
  {
    id: "auditoriums",
    title: "Virtual Auditoriums",
    description:
      "Host a series of webinars via an immersive virtual presentation hall.",
    image: "/official/venue-auditorium.png",
  },
  {
    id: "booths",
    title: "Interactive Exhibitor Booths",
    description:
      "Setup content-rich virtual booths that display videos, images, presentations, podcasts, job listings & more.",
    image: "/official/venue-single-stand.png",
  },
];

export const ABOUT_TIMELINE = [
  {
    phase: "01",
    title: "Purpose-Built for Global Reach",
    description:
      "Born to help organizations break beyond physical venue limits and connect worldwide audiences through dependable online conferences, trade shows, virtual museums and job fairs.",
  },
  {
    phase: "02",
    title: "Evolving into Unified Hybrid",
    description:
      "Expanded beyond virtual venues with mobile event apps, synchronized streaming, live polling and cross-channel tooling built for seamless hybrid execution.",
  },
  {
    phase: "03",
    title: "International Footprint",
    description:
      "Operating across the United Kingdom (Southampton HQ and Basingstoke) and India (Thane) to deliver responsive project onboarding and hands-on live event support.",
  },
  {
    phase: "04",
    title: "Enterprise Event Intelligence",
    description:
      "Continuing to refine immersive environments, matchmaking workflows and transparent post-event reporting for organizers, exhibitors and sponsors.",
  },
];
