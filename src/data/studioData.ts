export type WorkCategory =
  | 'All Works'
  | 'Enterprise Systems'
  | 'Commerce & Retail'
  | 'Platforms & EdTech';

export interface WorkProject {
  id: string;
  index: string;
  title: string;
  category: Exclude<WorkCategory, 'All Works'>;
  year: string;
  client: string;
  outcome: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  image: string;
  imageAlt: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface TeamMember {
  id: string;
  handle: string;
  name: string;
  role: string;
  focus: string;
  githubUrl: string;
  avatarUrl: string;
}

export interface CraftChapter {
  id: string;
  number: string;
  title: string;
  summary: string;
  details: string;
  deliverables: string[];
}

export interface StudioMetric {
  value: string;
  label: string;
  context: string;
}

export interface SectionWaypoint {
  id: string;
  index: string;
  label: string;
}

export const SECTION_WAYPOINTS: SectionWaypoint[] = [
  { id: 'sanctuary', index: '01', label: 'Sanctuary' },
  { id: 'about', index: '02', label: 'About Us' },
  { id: 'works', index: '03', label: 'Our Works' },
  { id: 'craft', index: '04', label: 'Craft' },
  { id: 'contact', index: '05', label: 'Contact' },
];

export const LOADER_PHRASES: string[] = [
  'Hello World',
  'const core = init("systems");',
  'await connect(modules);',
  '0x4D 0x4F 0x49 0x44 0x45 0x56',
  'deploy(architecture, precision);',
];

export const STUDIO_METRICS: StudioMetric[] = [
  {
    value: '15+',
    label: 'Core Production Systems',
    context: 'Delivered across ERP, Retail POS, CRM, Logistics TMS, E-Commerce & EdTech',
  },
  {
    value: '99.9%',
    label: 'Operational Reliability',
    context: 'Engineered for high-frequency billing, inventory sync, and multi-user workflows',
  },
  {
    value: '04',
    label: 'Core Engineers',
    context: 'Collaborative full-stack product team shipping end-to-end digital platforms',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'dev2111moi',
    handle: '@DEV2111moi',
    name: 'Devendra Kumar',
    role: 'Full-Stack & UI Engineer',
    focus: 'Frontend architecture, interactive interfaces & product delivery',
    githubUrl: 'https://github.com/DEV2111moi',
    avatarUrl: 'https://github.com/DEV2111moi.png',
  },
  {
    id: 'zoro-rk',
    handle: '@Zoro-RK',
    name: 'Ruuban Raj',
    role: 'Systems & Backend Architect',
    focus: 'Core ERP workflows, database modeling & API performance',
    githubUrl: 'https://github.com/Zoro-RK',
    avatarUrl: 'https://github.com/Zoro-RK.png',
  },
  {
    id: 'yokesh2203',
    handle: '@Yokesh2203',
    name: 'Yokesh',
    role: 'Platform & CRM Engineer',
    focus: 'Business logic automation, analytics pipelines & role access',
    githubUrl: 'https://github.com/Yokesh2203',
    avatarUrl: 'https://github.com/Yokesh2203.png',
  },
  {
    id: 'ajjiajji',
    handle: '@ajjiajji',
    name: 'Ajay Prasath',
    role: 'Application & Integration Engineer',
    focus: 'POS billing, fleet workflows & collaborative web platforms',
    githubUrl: 'https://github.com/ajjiajji',
    avatarUrl: 'https://github.com/ajjiajji.png',
  },
];

export const WORK_CATEGORIES: WorkCategory[] = [
  'All Works',
  'Enterprise Systems',
  'Commerce & Retail',
  'Platforms & EdTech',
];

export const STUDIO_WORKS: WorkProject[] = [
  {
    id: 'placement-crm',
    index: '01',
    title: 'Placement CRM Platform',
    category: 'Platforms & EdTech',
    year: '2026',
    client: 'Campus & Talent Placement Cells',
    outcome: 'End-to-end visibility across candidate pipelines, recruiter drives, and offer tracking',
    summary:
      'A dedicated customer and candidate relationship management system built to coordinate campus recruitment drives, employer outreach, and student placement stages.',
    challenge:
      'Coordinate hundreds of applicants, eligibility filters, recruiter schedules, and multi-round interview outcomes without manual tracking errors.',
    solution:
      'Built a structured pipeline CRM with automated eligibility shortlisting, recruiter communication logs, interview scheduling, and placement conversion analytics.',
    deliverables: ['Candidate Pipeline', 'Recruiter Portal', 'Drive Scheduling', 'Placement Analytics'],
    image: '/src/assets/images/work_placement_crm.svg',
    imageAlt: 'Placement CRM candidate pipeline and recruitment analytics interface',
    liveUrl: 'https://crm-suma.vercel.app/',
    featured: true,
  },
  {
    id: 'tms-platform',
    index: '02',
    title: 'Transport Management System (TMS)',
    category: 'Enterprise Systems',
    year: '2025',
    client: 'Fleet & Logistics Operations',
    outcome: 'Streamlined trip dispatch, vehicle maintenance logs, and freight billing accuracy',
    summary:
      'An operational transport and fleet management system covering route dispatch, driver assignment, fuel expense tracking, and consignment invoicing.',
    challenge:
      'Gain real-time visibility into fleet utilization, delivery milestones, and per-trip profitability across distributed dispatch teams.',
    solution:
      'Developed a centralized dispatch console with trip lifecycle tracking, automated freight billing, vehicle compliance reminders, and cost-per-kilometer reporting.',
    deliverables: ['Dispatch & Routing', 'Fleet & Driver Logs', 'Freight Invoicing', 'Trip Cost Analytics'],
    image: '/src/assets/images/work_tms_real.jpg',
    imageAlt: 'Transport Management System dispatch monitor displaying live fleet routes and trip schedules',
    liveUrl: 'https://github.com/DEV2111moi/tms.git',
  },
  {
    id: 'vj-home-foods',
    index: '03',
    title: 'VJ Home Foods — Digital Storefront',
    category: 'Commerce & Retail',
    year: '2025',
    client: 'VJ Home Foods',
    outcome: 'Seamless online ordering and catalog management for artisanal homemade food products',
    summary:
      'A modern direct-to-consumer e-commerce platform for traditional homemade snacks, pickles, and spice blends with streamlined order fulfillment.',
    challenge:
      'Present authentic homemade food products with appetizing clarity while simplifying weight-variant selection, cart checkout, and order tracking.',
    solution:
      'Crafted a responsive storefront featuring category filtering, pack-size pricing, kitchen-to-door order status updates, and an intuitive admin catalog.',
    deliverables: ['E-Commerce Storefront', 'Variant & Pack Pricing', 'Order Management', 'Brand Experience'],
    image: '/src/assets/images/work_vj_home_foods.svg',
    imageAlt: 'VJ Home Foods digital storefront featuring traditional snacks, pickles, and spice blends',
    liveUrl: 'https://www.vjhomefoods.com/',
  },
  {
    id: 'erp-system',
    index: '04',
    title: 'Enterprise Resource Planning (ERP) System',
    category: 'Enterprise Systems',
    year: '2026',
    client: 'Multi-Department Operations',
    outcome: 'Unified inventory, procurement, finance, and HR into a single real-time ledger',
    summary:
      'A modular ERP platform designed to centralize purchasing, warehouse stock control, accounting, and role-based operational reporting.',
    challenge:
      'Replace fragmented spreadsheets and disconnected departmental tools with a single source of truth capable of real-time stock and ledger reconciliation.',
    solution:
      'Architected a role-based web application with automated purchase-to-pay workflows, live inventory thresholds, and exportable audit-ready financial reports.',
    deliverables: ['Inventory & Procurement', 'Finance & Ledger', 'Role-Based Access', 'Executive Dashboards'],
    image: '/src/assets/images/work_erp_system_real.jpg',
    imageAlt: 'Ultrawide display showing Enterprise Resource Planning financial ledger, procurement, and inventory dashboard',
    liveUrl: 'https://erpmoiidev.vercel.app/login',
  },
  {
    id: 'supermarket-billing',
    index: '05',
    title: 'Supermarket Billing & POS System',
    category: 'Commerce & Retail',
    year: '2026',
    client: 'Retail & Supermarket Operations',
    outcome: 'Sub-second barcode checkout with automated GST invoicing and live stock deduction',
    summary:
      'High-speed point-of-sale and billing software built for multi-counter supermarkets, supporting barcode scanning, tax slabs, and daily shift reconciliation.',
    challenge:
      'Eliminate checkout queues during peak retail hours while keeping shelf inventory, supplier returns, and GST tax summaries accurate in real time.',
    solution:
      'Engineered a keyboard-first POS interface with instant barcode lookup, thermal receipt printing, split-payment handling, and automated stock alerts.',
    deliverables: ['Fast POS Checkout', 'GST & Tax Invoicing', 'Barcode Inventory Sync', 'Shift & Sales Reports'],
    image: '/src/assets/images/work_supermarket_billing_real.jpg',
    imageAlt: 'Modern supermarket checkout counter with touchscreen POS billing system and barcode scanner',
    liveUrl: 'https://github.com/Zoro-RK/srimakeupstudio',
  },
  {
    id: 'tnpsc-study-circle',
    index: '06',
    title: 'TNPSC Study Circle — Collaborative Preparation Space',
    category: 'Platforms & EdTech',
    year: '2026',
    client: 'TNPSC Aspirant Community',
    outcome: 'Structured peer study circles, mock test analytics, and shared syllabus repositories',
    summary:
      'A collaborative exam preparation workspace tailored for TNPSC aspirants to share curated notes, attempt timed mock tests, and track syllabus mastery together.',
    challenge:
      'Help competitive exam aspirants stay consistent and organized across vast state-level syllabi without scattered PDFs and isolated study routines.',
    solution:
      'Built a collaborative study platform with topic-wise question banks, timed practice assessments, shared revision notes, and group progress leaderboards.',
    deliverables: ['Collaborative Notes', 'Timed Mock Tests', 'Syllabus Tracker', 'Study Circle Rooms'],
    image: '/src/assets/images/work_tnpsc_study_circle.svg',
    imageAlt: 'TNPSC Study Circle collaborative mock test, syllabus mastery, and shared notes workspace',
    liveUrl: 'https://testmaster-eight.vercel.app/',
  },
];

export const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: 'enterprise-erp-tms',
    number: '01.',
    title: 'Enterprise ERP & Logistics Systems',
    summary: 'Modular business software for inventory, procurement, finance, and fleet operations.',
    details:
      'We architect dependable operational backbones—from multi-department ERP ledgers to Transport Management Systems—with strict role-based access, audit trails, and real-time reporting.',
    deliverables: ['ERP Modules', 'TMS Dispatch Workflows', 'Role-Based Dashboards'],
  },
  {
    id: 'retail-pos-commerce',
    number: '02.',
    title: 'High-Throughput POS & Digital Commerce',
    summary: 'Fast supermarket billing counters, GST invoicing, and direct-to-consumer storefronts.',
    details:
      'Our retail and commerce builds prioritize speed at the counter and clarity online, pairing barcode-ready billing flows with live stock synchronization and responsive storefronts.',
    deliverables: ['Supermarket POS Billing', 'GST & Tax Engine', 'E-Commerce Storefronts'],
  },
  {
    id: 'crm-collaborative-platforms',
    number: '03.',
    title: 'CRM & Collaborative Learning Platforms',
    summary: 'Structured candidate pipelines, placement workflows, and community study spaces.',
    details:
      'Whether managing campus recruitment drives in a Placement CRM or powering peer preparation in TNPSC Study Circle, we design clear workflows that keep teams and learners aligned.',
    deliverables: ['Placement CRM Pipelines', 'Mock Test & Study Spaces', 'Automated Notifications'],
  },
  {
    id: 'production-engineering',
    number: '04.',
    title: 'Production Full-Stack & Spatial Web Engineering',
    summary: 'Clean TypeScript codebases, accessible interfaces, and performance-tuned web apps.',
    details:
      'Every product is engineered with maintainable React and TypeScript architecture, semantic accessibility, automated test coverage, and disciplined bundle performance.',
    deliverables: ['React & TypeScript', 'API & Database Design', 'Performance Optimization'],
  },
];

export const STUDIO_TESTIMONIAL = {
  quote:
    'MOIDEV transformed our daily billing and inventory operations into a unified, reliable system. Checkout speed improved immediately while management gained clear, real-time visibility across stock and accounts.',
  author: 'Operations Lead',
  role: 'Retail & Enterprise Systems Partner',
  organization: 'Commercial Client Deployment',
};

export type ThemeMode = 'dark' | 'light';

export const ABOUT_STUDIO_IMAGE = {
  src: '/src/assets/images/about_studio_sanctuary_1797347047615.jpg',
  alt: 'Minimalist studio workspace illuminated by warm shoji screens and clean architectural lines',
};

export const SAKURA_BACKDROPS: Record<ThemeMode, { src: string; alt: string }> = {
  dark: {
    src: '/src/assets/images/sakura_backdrop_dark_1797348715554.jpg',
    alt: 'Nocturnal ink-painted sakura cherry blossom branches framing the dark sanctuary',
  },
  light: {
    src: '/src/assets/images/sakura_backdrop_light_1797348719162.jpg',
    alt: 'Morning washi-ivory sakura cherry blossom branches framing the bright sanctuary',
  },
};

export const LOADING_ART_BACKDROPS: Record<ThemeMode, { src: string; alt: string }> = {
  dark: {
    src: '/src/assets/images/loading_art_dark_1797356250941.jpg',
    alt: 'Minimal sumi-e ink composition with antique-gold sakura twig on deep obsidian',
  },
  light: {
    src: '/src/assets/images/loading_art_light_1797356252708.jpg',
    alt: 'Minimal sumi-e ink composition with sakura twig and pale ink mist on washi ivory',
  },
};

export type BranchSectionVariant = 'about' | 'craft' | 'contact';

export const SECTION_ART_BACKDROPS: Record<
  BranchSectionVariant,
  Record<ThemeMode, { src: string; alt: string }>
> = {
  about: {
    dark: {
      src: '/src/assets/images/about_branch_dark_minimal_1797441406219.jpg',
      alt: 'Sparse nocturnal sumi-e sakura branch with warm ivory blossoms on obsidian',
    },
    light: {
      src: '/src/assets/images/about_branch_light_minimal_1797441409214.jpg',
      alt: 'Sparse charcoal sumi-e sakura branch with terracotta-vermilion blossoms on stone white',
    },
  },
  craft: {
    dark: {
      src: '/src/assets/images/craft_branch_dark_minimal_1797441408829.jpg',
      alt: 'Slender nocturnal weeping sakura twigs along the right edge on obsidian',
    },
    light: {
      src: '/src/assets/images/craft_branch_light_minimal_1797441409876.jpg',
      alt: 'Slender charcoal weeping sakura twigs along the right edge on stone white',
    },
  },
  contact: {
    dark: {
      src: '/src/assets/images/contact_branch_dark_minimal_1797441410823.jpg',
      alt: 'Slim nocturnal gnarled sakura branch emerging from the lower left on obsidian',
    },
    light: {
      src: '/src/assets/images/contact_branch_light_minimal_1797441410220.jpg',
      alt: 'Slim charcoal gnarled sakura branch emerging from the lower left on stone white',
    },
  },
};
