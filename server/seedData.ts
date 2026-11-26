export interface SeedProject {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image_url: string;
  live_url: string;
  category: string;
  technologies: string[];
  status: 'Published' | 'Draft';
  featured: boolean;
  display_order: number;
  mockup_variant: string;
  accent_tone: 'olive' | 'charcoal' | 'sand' | 'stone';
  is_demo: boolean;
}

export const INITIAL_PROJECTS_SEED: SeedProject[] = [
  {
    title: 'E-Commerce Website',
    slug: 'e-commerce-website',
    description:
      'Editorial storefront featuring curated product grids, interactive filtering, and a streamlined checkout flow.',
    overview:
      'Designed as a refined online retail experience with generous white space, responsive product cards, instant cart state updates, and accessible keyboard navigation.',
    image_url: '/src/assets/images/project_ecommerce_mockup_1795613704155.jpg',
    live_url: 'https://example.com/demo/ecommerce',
    category: 'Retail & Storefront',
    technologies: ['React', 'Tailwind CSS', 'JavaScript', 'Responsive UI'],
    status: 'Published',
    featured: true,
    display_order: 1,
    mockup_variant: 'ecommerce',
    accent_tone: 'olive',
    is_demo: true,
  },
  {
    title: 'Portfolio Website',
    slug: 'portfolio-website',
    description:
      'Minimalist creative portfolio pairing serif display headlines with mobile-first case study layouts.',
    overview:
      'Built to showcase visual storytelling and personal branding across desktop and mobile viewports with smooth transitions and clean typographic hierarchy.',
    image_url: '/src/assets/images/project_portfolio_mockup_1795613703804.jpg',
    live_url: 'https://example.com/demo/portfolio',
    category: 'Creative Identity',
    technologies: ['Next.js', 'Tailwind CSS', 'HTML5', 'CSS3'],
    status: 'Published',
    featured: true,
    display_order: 2,
    mockup_variant: 'portfolio',
    accent_tone: 'charcoal',
    is_demo: true,
  },
  {
    title: 'Business Landing Page',
    slug: 'business-landing-page',
    description:
      'High-clarity architectural landing page engineered for brand credibility, service discovery, and lead capture.',
    overview:
      'Structured around clear focal anchors, scannable value propositions, and responsive call-to-action sections tailored for modern service firms.',
    image_url: '/src/assets/images/project_business_mockup_1795613704522.jpg',
    live_url: 'https://example.com/demo/business',
    category: 'Brand & Conversion',
    technologies: ['React', 'CSS3', 'JavaScript', 'Web Optimization'],
    status: 'Published',
    featured: true,
    display_order: 3,
    mockup_variant: 'business',
    accent_tone: 'sand',
    is_demo: true,
  },
  {
    title: 'Restaurant Website',
    slug: 'restaurant-website',
    description:
      'Warm hospitality site featuring seasonal tasting menus, chef highlights, and table reservation layout.',
    overview:
      'Crafted with inviting editorial typography, categorized course menus, and mobile-friendly reservation inquiry controls.',
    image_url: '',
    live_url: '',
    category: 'Hospitality & Dining',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
    status: 'Published',
    featured: false,
    display_order: 4,
    mockup_variant: 'restaurant',
    accent_tone: 'olive',
    is_demo: true,
  },
  {
    title: 'Real Estate Website',
    slug: 'real-estate-website',
    description:
      'Clean property listing experience with location filters, architectural photo grids, and agent contact cards.',
    overview:
      'Organizes residential listings into scannable property cards with clear pricing, floor-plan specs, and viewing request forms.',
    image_url: '',
    live_url: '',
    category: 'Property & Architecture',
    technologies: ['React', 'Tailwind CSS', 'JavaScript'],
    status: 'Published',
    featured: false,
    display_order: 5,
    mockup_variant: 'realestate',
    accent_tone: 'stone',
    is_demo: true,
  },
  {
    title: 'Blog Platform',
    slug: 'blog-platform',
    description:
      'Reader-focused digital journal built around comfortable line lengths, topic filtering, and article typography.',
    overview:
      'Prioritizes reading comfort with balanced 65ch article measure, subtle category dividers, and clean featured essay cards.',
    image_url: '',
    live_url: '',
    category: 'Publishing & Editorial',
    technologies: ['Next.js', 'Tailwind CSS', 'HTML5'],
    status: 'Published',
    featured: false,
    display_order: 6,
    mockup_variant: 'blog',
    accent_tone: 'sand',
    is_demo: true,
  },
  {
    title: 'Dashboard UI',
    slug: 'dashboard-ui',
    description:
      'Structured operational workspace displaying KPI summaries, activity tables, and clean sidebar navigation.',
    overview:
      'Focuses on visual clarity for dense metrics using tabular numerals, subdued borders, and responsive panel layouts.',
    image_url: '',
    live_url: '',
    category: 'Analytics & Interface',
    technologies: ['React', 'Tailwind CSS', 'JavaScript', 'UI Implementation'],
    status: 'Published',
    featured: false,
    display_order: 7,
    mockup_variant: 'dashboard',
    accent_tone: 'charcoal',
    is_demo: true,
  },
  {
    title: 'Travel Website',
    slug: 'travel-website',
    description:
      'Curated travel guide layout highlighting seasonal itineraries, destination cards, and trip planning inquiries.',
    overview:
      'Combines editorial destination previews with clean itinerary timelines and responsive card layouts.',
    image_url: '',
    live_url: '',
    category: 'Destinations & Guides',
    technologies: ['HTML5', 'CSS3', 'Tailwind CSS', 'JavaScript'],
    status: 'Published',
    featured: false,
    display_order: 8,
    mockup_variant: 'travel',
    accent_tone: 'olive',
    is_demo: true,
  },
  {
    title: 'Fashion Store',
    slug: 'fashion-store',
    description:
      'Contemporary apparel storefront blending seasonal lookbook photography with clean size and color selection.',
    overview:
      'Designed around understated luxury proportions, crisp product detail drawers, and effortless mobile browsing.',
    image_url: '',
    live_url: '',
    category: 'Apparel & Lookbook',
    technologies: ['React', 'Tailwind CSS', 'CSS3'],
    status: 'Published',
    featured: false,
    display_order: 9,
    mockup_variant: 'fashion',
    accent_tone: 'stone',
    is_demo: true,
  },
  {
    title: 'Education Website',
    slug: 'education-website',
    description:
      'Accessible academic portal presenting structured course catalogs, curriculum modules, and enrollment CTAs.',
    overview:
      'Built to make course discovery intuitive with clear syllabus breakdowns, instructor profiles, and responsive schedule cards.',
    image_url: '',
    live_url: '',
    category: 'Learning & Courses',
    technologies: ['React', 'Bootstrap', 'HTML5', 'CSS3'],
    status: 'Published',
    featured: false,
    display_order: 10,
    mockup_variant: 'education',
    accent_tone: 'olive',
    is_demo: true,
  },
  {
    title: 'SaaS Landing Page',
    slug: 'saas-landing-page',
    description:
      'Modern software product page featuring clear workflow sections, pricing tiers, and interactive FAQ toggles.',
    overview:
      'Translates complex product capabilities into clean visual blocks with scannable feature comparisons and responsive pricing grids.',
    image_url: '',
    live_url: '',
    category: 'Software & Product',
    technologies: ['Next.js', 'Tailwind CSS', 'JavaScript'],
    status: 'Published',
    featured: false,
    display_order: 11,
    mockup_variant: 'saas',
    accent_tone: 'charcoal',
    is_demo: true,
  },
  {
    title: 'Agency Website',
    slug: 'agency-website',
    description:
      'Creative digital studio showcase highlighting selected capabilities, team ethos, and client engagement steps.',
    overview:
      'Balances bold serif statements with structured service columns and clean case-study index rows.',
    image_url: '',
    live_url: '',
    category: 'Studio & Digital',
    technologies: ['React', 'Tailwind CSS', 'UI Implementation'],
    status: 'Published',
    featured: false,
    display_order: 12,
    mockup_variant: 'agency',
    accent_tone: 'sand',
    is_demo: true,
  },
  {
    title: 'Product Showcase',
    slug: 'product-showcase',
    description:
      'Focused single-product launch experience highlighting material craftsmanship, specifications, and pre-order flow.',
    overview:
      'Uses generous negative space, crisp technical spec rows, and high-contrast detail panels to keep focus on the product.',
    image_url: '',
    live_url: '',
    category: 'Hardware & Craft',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Web Optimization'],
    status: 'Published',
    featured: false,
    display_order: 13,
    mockup_variant: 'product',
    accent_tone: 'stone',
    is_demo: true,
  },
  {
    title: 'Healthcare Website',
    slug: 'healthcare-website',
    description:
      'Calm, trustworthy clinic website offering practitioner directories, patient resources, and appointment booking.',
    overview:
      'Prioritizes WCAG contrast, clear medical service cards, and stress-free navigation for patients on any device.',
    image_url: '',
    live_url: '',
    category: 'Wellness & Clinic',
    technologies: ['React', 'Tailwind CSS', 'Responsive Design'],
    status: 'Published',
    featured: false,
    display_order: 14,
    mockup_variant: 'healthcare',
    accent_tone: 'olive',
    is_demo: true,
  },
  {
    title: 'News Website',
    slug: 'news-website',
    description:
      'Broadsheet-inspired digital publication organized with clear editorial sections, lead stories, and briefs.',
    overview:
      'Applies disciplined grid columns, crisp hairline dividers, and fast section navigation for high-volume editorial content.',
    image_url: '',
    live_url: '',
    category: 'Media & Publication',
    technologies: ['Next.js', 'CSS3', 'JavaScript', 'HTML5'],
    status: 'Published',
    featured: false,
    display_order: 15,
    mockup_variant: 'news',
    accent_tone: 'sand',
    is_demo: true,
  },
  {
    title: 'Photography Portfolio',
    slug: 'photography-portfolio',
    description:
      'Gallery-first visual portfolio built with masonry-inspired framing, collection filters, and lightbox viewing.',
    overview:
      'Keeps UI chrome minimal so visual compositions remain the focal point across desktop and mobile galleries.',
    image_url: '',
    live_url: '',
    category: 'Visual Arts',
    technologies: ['React', 'Tailwind CSS', 'Web Optimization'],
    status: 'Published',
    featured: false,
    display_order: 16,
    mockup_variant: 'photography',
    accent_tone: 'charcoal',
    is_demo: true,
  },
  {
    title: 'Booking Website',
    slug: 'booking-website',
    description:
      'Streamlined appointment and studio booking interface with service selection, time slots, and instant summary.',
    overview:
      'Guides visitors step by step from choosing a service tier to picking an available date and confirming details.',
    image_url: '',
    live_url: '',
    category: 'Scheduling & Services',
    technologies: ['React', 'JavaScript', 'Tailwind CSS'],
    status: 'Published',
    featured: false,
    display_order: 17,
    mockup_variant: 'booking',
    accent_tone: 'olive',
    is_demo: true,
  },
  {
    title: 'Corporate Website',
    slug: 'corporate-website',
    description:
      'Refined corporate web presence detailing advisory services, leadership insights, and global contact channels.',
    overview:
      'Structured for executive readability with authoritative serif headings, clean stat blocks, and accessible navigation.',
    image_url: '',
    live_url: '',
    category: 'Enterprise & Consulting',
    technologies: ['Next.js', 'Bootstrap', 'CSS3', 'HTML5'],
    status: 'Published',
    featured: false,
    display_order: 18,
    mockup_variant: 'corporate',
    accent_tone: 'stone',
    is_demo: true,
  },
  {
    title: 'Creative Landing Page',
    slug: 'creative-landing-page',
    description:
      'Expressive campaign landing page combining asymmetric editorial composition with smooth scroll choreography.',
    overview:
      'Crafted to introduce a seasonal brand release with distinct visual pacing and responsive typography scaling.',
    image_url: '',
    live_url: '',
    category: 'Campaign & Launch',
    technologies: ['HTML5', 'CSS3', 'Tailwind CSS', 'JavaScript'],
    status: 'Published',
    featured: false,
    display_order: 19,
    mockup_variant: 'creative',
    accent_tone: 'sand',
    is_demo: true,
  },
  {
    title: 'Responsive Web Application',
    slug: 'responsive-web-application',
    description:
      'Client-side task and project planner web application with dynamic state updates, filtering, and persistence.',
    overview:
      'Demonstrates modular React component architecture, clean state management, and seamless usability from 390px mobile to 1440px desktop.',
    image_url: '',
    live_url: '',
    category: 'Interactive Web App',
    technologies: ['React', 'JavaScript', 'Tailwind CSS', 'Git'],
    status: 'Published',
    featured: false,
    display_order: 20,
    mockup_variant: 'webapp',
    accent_tone: 'charcoal',
    is_demo: true,
  },
];
