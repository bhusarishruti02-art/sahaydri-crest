import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  Inquiry,
  InquiryStatus,
  InquiryType,
  LuxuryProject,
  Property,
  Testimonial,
  UserAccount,
  ValuationDetails,
} from '../src/types/realEstate.ts';

interface StoredUser extends UserAccount {
  passwordHash: string;
}

interface DatabaseSchema {
  properties: Property[];
  projects: LuxuryProject[];
  testimonials: Testimonial[];
  users: StoredUser[];
  inquiries: Inquiry[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'sahyadri-ahilyanagar-db.json');

export const ASSET_IMAGES = {
  kedgaonHero: '/src/assets/images/kedgaon_hero_residence_1796030483457.jpg',
  commercialPlaza: '/src/assets/images/ahilyanagar_commercial_plaza_1796030483985.jpg',
  savediApartments: '/src/assets/images/savedi_luxury_apartments_1796030484084.jpg',
  highwayShowroom: '/src/assets/images/highway_retail_showroom_1796030484149.jpg',
  luxuryInterior: '/src/assets/images/property_penthouse_manhattan_1796029802004.jpg',
  courtyardVilla: '/src/assets/images/property_coastal_pavilion_1796029804091.jpg',
} as const;

const SEED_PROPERTIES: Property[] = [
  {
    id: 'prop-kedgaon-basalt-villa',
    referenceCode: 'SCR-101',
    title: 'Sahyadri Courtyard Bungalow',
    subtitle: 'Independent 4 BHK basalt & glass corner bungalow near Kedgaon Devi Corridor',
    location: 'Kedgaon, Ahilyanagar',
    city: 'Kedgaon',
    country: 'India',
    coordinates: { lat: 19.0642, lng: 74.7165 },
    price: 18500000,
    listingType: 'buy',
    category: 'Residential',
    propertyType: 'Villa / Bungalow',
    status: 'available',
    bedrooms: 4,
    bathrooms: 4,
    areaSqft: 3600,
    lotSqft: 5200,
    yearBuilt: 2025,
    architect: 'Deshmukh & Patil Architects',
    description:
      'Set on a quiet avenue off Kedgaon Devi Road with swift connectivity to the Pune-Ahilyanagar and Solapur highways, this bespoke independent bungalow blends natural Deccan basalt masonry with sunlit double-height living spaces, landscaped courtyard gardens, and covered dual-car parking.',
    highlights: [
      'Clear NA non-agricultural title with MahaRERA registration',
      'Double-height living room opening onto private landscaped lawn',
      'Solar water heating, rainwater harvesting & EV charging bay',
      '5 mins from Kedgaon Railway Crossing & Solapur Highway Bypass',
    ],
    amenities: [
      'Private Lawn',
      'Covered 2-Car Parking',
      'Solar Power Backup',
      'Modular Kitchen',
      'CCTV Perimeter',
      'Vastu Compliant',
    ],
    images: [
      ASSET_IMAGES.kedgaonHero,
      ASSET_IMAGES.courtyardVilla,
      ASSET_IMAGES.luxuryInterior,
    ],
    virtualTourRooms: [
      {
        name: 'Garden Facade & Verandah',
        image: ASSET_IMAGES.kedgaonHero,
        description: 'Twilight courtyard elevation with warm architectural stone lighting.',
      },
      {
        name: 'Double-Height Living Salon',
        image: ASSET_IMAGES.luxuryInterior,
        description: 'Italian marble flooring and custom teakwood ceiling detailing.',
      },
      {
        name: 'Rear Stone Colonnade',
        image: ASSET_IMAGES.courtyardVilla,
        description: 'Shaded family sit-out overlooking landscaped garden beds.',
      },
    ],
    featured: true,
    trending: true,
    createdAt: '2026-10-12T10:00:00.000Z',
  },
  {
    id: 'prop-kedgaon-highway-showroom',
    referenceCode: 'SCR-108',
    title: 'Solapur Road Signature Showroom',
    subtitle: 'High-visibility 60-ft frontage commercial retail & automotive showroom in Kedgaon',
    location: 'Kedgaon Bypass, Ahilyanagar',
    city: 'Kedgaon',
    country: 'India',
    coordinates: { lat: 19.0598, lng: 74.7212 },
    price: 24000000,
    listingType: 'buy',
    category: 'Commercial',
    propertyType: 'Retail Showroom',
    status: 'available',
    bedrooms: 0,
    bathrooms: 4,
    areaSqft: 4800,
    lotSqft: 6800,
    yearBuilt: 2026,
    architect: 'Nagar Commercial Atelier',
    description:
      'Positioned along the high-growth Kedgaon Bypass commercial belt, this double-height corner showroom features full-height toughened glass glazing, dedicated customer forecourt parking for 14 vehicles, and reinforced mezzanine floor ready for flagship retail, electronics, banking, or automobile brands.',
    highlights: [
      '60-foot main road frontage on Kedgaon-Solapur commercial stretch',
      '18-foot clear floor-to-ceiling height with mezzanine office gallery',
      '3-phase 65 kVA commercial power sanction & DG enclosure',
      'Dedicated visitor parking apron with easy service-lane access',
    ],
    amenities: [
      '60 ft Road Frontage',
      '14-Car Visitor Parking',
      '3-Phase Power',
      'Mezzanine Executive Wing',
      'Fire NOC Approved',
      '24/7 Security',
    ],
    images: [
      ASSET_IMAGES.highwayShowroom,
      ASSET_IMAGES.commercialPlaza,
    ],
    virtualTourRooms: [
      {
        name: 'Highway Glass Facade',
        image: ASSET_IMAGES.highwayShowroom,
        description: 'Double-height illuminated storefront facing Kedgaon main arterial road.',
      },
      {
        name: 'Executive Mezzanine Gallery',
        image: ASSET_IMAGES.commercialPlaza,
        description: 'Client reception atrium and administrative suite.',
      },
    ],
    featured: true,
    trending: true,
    createdAt: '2026-10-18T12:00:00.000Z',
  },
  {
    id: 'prop-savedi-crest-residences',
    referenceCode: 'SCR-204',
    title: 'Pipeline Crest 3 & 4 BHK Residences',
    subtitle: 'Corner sky-deck apartments along Savedi Pipeline Road with podium amenities',
    location: 'Savedi, Ahilyanagar',
    city: 'Savedi',
    country: 'India',
    coordinates: { lat: 19.1165, lng: 74.7362 },
    price: 11500000,
    listingType: 'buy',
    category: 'Residential',
    propertyType: 'Apartment',
    status: 'available',
    bedrooms: 3,
    bathrooms: 3,
    areaSqft: 2150,
    lotSqft: 2150,
    yearBuilt: 2025,
    architect: 'Sahyadri Urban Studio',
    description:
      'Located in Ahilyanagar’s premier residential neighborhood off Pipeline Road, Savedi, these corner residences feature three-side open cross-ventilation, wide sit-out decks, biometric elevator access, and immediate proximity to top schools, hospitals, and dining avenues.',
    highlights: [
      'Only 2 residences per floor with private foyer entry',
      'Wraparound sunset balcony with toughened glass railing',
      'Rooftop wellness lounge, indoor games pavilion & EV bays',
      'Walking distance to Pipeline Road schools, clinics & parks',
    ],
    amenities: [
      'Private Lift Foyer',
      'Rooftop Lounge',
      'EV Charging',
      'Biometric Access',
      '24/7 Power Backup',
      'Children Play Court',
    ],
    images: [
      ASSET_IMAGES.savediApartments,
      ASSET_IMAGES.luxuryInterior,
      ASSET_IMAGES.kedgaonHero,
    ],
    virtualTourRooms: [
      {
        name: 'Sandstone & Glass Elevation',
        image: ASSET_IMAGES.savediApartments,
        description: 'Cantilevered balconies overlooking Savedi’s tree-lined avenues.',
      },
      {
        name: 'Living & Dining Suite',
        image: ASSET_IMAGES.luxuryInterior,
        description: 'Spacious open-plan living gallery with full-height windows.',
      },
    ],
    featured: true,
    trending: false,
    createdAt: '2026-10-22T09:00:00.000Z',
  },
  {
    id: 'prop-station-orion-office',
    referenceCode: 'SCR-312',
    title: 'Orion Corporate Office Floor',
    subtitle: 'Grade-A furnished commercial office suite available for lease on Station Road',
    location: 'Station Road, Ahilyanagar',
    city: 'Station Road',
    country: 'India',
    coordinates: { lat: 19.0785, lng: 74.7398 },
    price: 95000,
    listingType: 'rent',
    category: 'Commercial',
    propertyType: 'Commercial Office',
    status: 'available',
    bedrooms: 0,
    bathrooms: 3,
    areaSqft: 3200,
    lotSqft: 3200,
    yearBuilt: 2025,
    architect: 'Kulkarni Commercial Partners',
    description:
      'Plug-and-play Grade-A corporate office floor ideally suited for banks, wealth advisories, diagnostic headquarters, or IT/consulting teams. Features acoustic director cabins, 24-seat conference room, fiber-optic redundancy, and basement valet parking.',
    highlights: [
      'Immediate possession with 32 ergonomic workstations + 3 executive cabins',
      '100% automatic DG backup & dual high-speed passenger lifts',
      'Minutes from Ahilyanagar Railway Station & Collectorate Hub',
      'Flexible 3 to 9 year corporate lease tenure available',
    ],
    amenities: [
      'Furnished Workstations',
      'Boardroom',
      '100% DG Backup',
      'Basement Parking',
      'Access Control',
      'Pantry Lounge',
    ],
    images: [
      ASSET_IMAGES.commercialPlaza,
      ASSET_IMAGES.highwayShowroom,
    ],
    virtualTourRooms: [
      {
        name: 'Corporate Plaza Atrium',
        image: ASSET_IMAGES.commercialPlaza,
        description: 'Double-height stone reception and glass tower facade.',
      },
      {
        name: 'Street Level Retail Access',
        image: ASSET_IMAGES.highwayShowroom,
        description: 'Prominent boulevard approach with visitor drop-off.',
      },
    ],
    featured: false,
    trending: true,
    createdAt: '2026-11-01T14:30:00.000Z',
  },
  {
    id: 'prop-burudgaon-row-villa',
    referenceCode: 'SCR-405',
    title: 'Renuka Park Gated Row Villa',
    subtitle: '4 BHK semi-furnished family row house for rent between Kedgaon & Burudgaon Road',
    location: 'Burudgaon Road, Ahilyanagar',
    city: 'Burudgaon Road',
    country: 'India',
    coordinates: { lat: 19.0688, lng: 74.7310 },
    price: 42000,
    listingType: 'rent',
    category: 'Residential',
    propertyType: 'Row House',
    status: 'available',
    bedrooms: 4,
    bathrooms: 4,
    areaSqft: 2450,
    lotSqft: 2100,
    yearBuilt: 2024,
    architect: 'Deccan Residential Studio',
    description:
      'Designed for executive families and relocating specialists, this corner row villa sits in a serene gated society connecting Kedgaon and Burudgaon Road. Includes private terrace lounge, modular kitchen, wardrobes, and 24-hour security.',
    highlights: [
      'Gated 24-villa enclave with paved internal avenues and clubhouse',
      'Semi-furnished with split ACs, modular cabinetry & solar water',
      '6 minutes to Kedgaon Industrial Corridor & Station Road',
      'Private terrace pergola ideal for evening family gatherings',
    ],
    amenities: [
      'Gated Community',
      'Private Terrace',
      'Modular Kitchen',
      'Car Porch',
      '24/7 Water Supply',
      'Park Facing',
    ],
    images: [
      ASSET_IMAGES.courtyardVilla,
      ASSET_IMAGES.kedgaonHero,
      ASSET_IMAGES.luxuryInterior,
    ],
    virtualTourRooms: [
      {
        name: 'Private Courtyard Deck',
        image: ASSET_IMAGES.courtyardVilla,
        description: 'Sunlit limestone patio and private verandah.',
      },
      {
        name: 'Primary Living Room',
        image: ASSET_IMAGES.luxuryInterior,
        description: 'Spacious family lounge with custom woodwork.',
      },
    ],
    featured: false,
    trending: true,
    createdAt: '2026-11-05T11:15:00.000Z',
  },
  {
    id: 'prop-nagapur-midc-hub',
    referenceCode: 'SCR-509',
    title: 'Nagapur MIDC Corporate & Logistics Complex',
    subtitle: 'Turnkey commercial corporate building & warehouse facility in Nagapur MIDC',
    location: 'Nagapur MIDC, Ahilyanagar',
    city: 'Nagapur MIDC',
    country: 'India',
    coordinates: { lat: 19.1462, lng: 74.6968 },
    price: 36000000,
    listingType: 'buy',
    category: 'Commercial',
    propertyType: 'Commercial Complex',
    status: 'available',
    bedrooms: 0,
    bathrooms: 6,
    areaSqft: 9500,
    lotSqft: 18000,
    yearBuilt: 2025,
    architect: 'Maharashtra Infra Consultants',
    description:
      'Purpose-built MIDC commercial and light-industrial corporate complex featuring an air-conditioned executive office block, high-bay dispatch warehouse, heavy-vehicle turning apron, and direct access to Ahilyanagar-Manmad & Pune corridors.',
    highlights: [
      'Clear MIDC industrial-commercial transfer eligibility',
      '26-foot clear height warehouse bay with dual dock shutters',
      'Dedicated 100 kVA transformer and fire hydrant ring',
      '3,000 sq ft contemporary glass corporate administrative wing',
    ],
    amenities: [
      'Loading Bays',
      '100 kVA Transformer',
      'Executive Office Wing',
      'Heavy Truck Access',
      'Fire Hydrant System',
      'Security Cabin',
    ],
    images: [
      ASSET_IMAGES.commercialPlaza,
      ASSET_IMAGES.highwayShowroom,
    ],
    virtualTourRooms: [
      {
        name: 'Corporate Block Facade',
        image: ASSET_IMAGES.commercialPlaza,
        description: 'Modern glass administrative headquarters.',
      },
      {
        name: 'Dispatch & Showroom Bay',
        image: ASSET_IMAGES.highwayShowroom,
        description: 'Wide paved access forecourt and display frontage.',
      },
    ],
    featured: true,
    trending: false,
    createdAt: '2026-11-10T08:45:00.000Z',
  },
];

const SEED_PROJECTS: LuxuryProject[] = [
  {
    id: 'proj-sahyadri-greens',
    title: 'Sahyadri Greens Enclave',
    location: 'Kedgaon Devi Road, Ahilyanagar',
    architect: 'Deshmukh & Patil Architects',
    completion: 'Possession Dec 2026',
    startingPrice: 7200000,
    unitsAvailable: 11,
    summary:
      'MahaRERA-registered gated residential community offering independent NA bungalow plots and 3 & 4 BHK courtyard villas in Kedgaon.',
    image: ASSET_IMAGES.kedgaonHero,
    status: 'RERA Approved',
  },
  {
    id: 'proj-orion-trade-centre',
    title: 'Orion Trade Centre',
    location: 'Pipeline Road, Savedi, Ahilyanagar',
    architect: 'Nagar Commercial Atelier',
    completion: 'Ready for Fit-Out',
    startingPrice: 8800000,
    unitsAvailable: 7,
    summary:
      'Landmark commercial tower combining double-height high-street retail showrooms with Grade-A corporate offices and multi-level parking.',
    image: ASSET_IMAGES.commercialPlaza,
    status: 'Commercial Flagship',
  },
  {
    id: 'proj-deccan-heights',
    title: 'Deccan Crest Residences',
    location: 'Burudgaon Road, Ahilyanagar',
    architect: 'Sahyadri Urban Studio',
    completion: 'Q3 2027',
    startingPrice: 9400000,
    unitsAvailable: 14,
    summary:
      'Elevated 3 & 4 BHK residential apartments with private elevator lobbies, rooftop sky gardens, and seamless Kedgaon connectivity.',
    image: ASSET_IMAGES.savediApartments,
    status: 'Pre-Launch Booking',
  },
];

const SEED_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Dr. Rajeshwar Kulkarni',
    role: 'Director, Kulkarni Multispeciality Centre',
    city: 'Savedi, Ahilyanagar',
    acquisition: 'Acquired Pipeline Road Commercial Wing (₹2.1 Cr)',
    quote:
      'Sahyadri Crest handled our clinic expansion from site identification to clear-title registration in 45 days with complete transparency on zoning and parking.',
  },
  {
    id: 'test-2',
    name: 'Vikram & Snehal Deshmukh',
    role: 'Industrialist & Architect',
    city: 'Kedgaon, Ahilyanagar',
    acquisition: 'Purchased 4 BHK Bungalow in Kedgaon (₹1.85 Cr)',
    quote:
      'Finding a clear-title corner bungalow near Kedgaon Devi Road with modern architecture was effortless. Their team coordinated our bank sanction and legal verification seamlessly.',
  },
  {
    id: 'test-3',
    name: 'Prashant Oswal',
    role: 'Managing Partner, Oswal Motors & Retail',
    city: 'Station Road & MIDC',
    acquisition: 'Leased 4,800 sq ft Highway Showroom',
    quote:
      'For commercial spaces in Kedgaon and Nagapur MIDC, their market valuation data and direct owner network saved us months of negotiation.',
  },
];

const SEED_INQUIRIES: Inquiry[] = [
  {
    id: 'inq-1001',
    propertyId: 'prop-kedgaon-basalt-villa',
    propertyTitle: 'Sahyadri Courtyard Bungalow',
    inquiryType: 'viewing',
    name: 'Aditya Joshi',
    email: 'aditya.joshi@puneventures.in',
    phone: '+91 98220 44120',
    message: 'Interested in visiting the Kedgaon bungalow this Saturday morning with family.',
    preferredDate: '2026-12-06',
    status: 'scheduled',
    createdAt: '2026-11-28T16:20:00.000Z',
  },
  {
    id: 'inq-1002',
    inquiryType: 'valuation',
    name: 'Suhasini Pawar',
    email: 'suhasini@pawarholdings.in',
    phone: '+91 94231 78510',
    message: 'Looking to sell or lease a 6,000 sq ft commercial building near Kedgaon Bypass.',
    valuationDetails: {
      address: 'Solapur Highway Touch, Kedgaon, Ahilyanagar',
      propertyType: 'Commercial Complex',
      estimatedValue: '₹2.90 Cr',
      areaSqft: '6,000',
    },
    status: 'new',
    createdAt: '2026-11-29T11:05:00.000Z',
  },
];

let cache: DatabaseSchema | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDb(): DatabaseSchema {
  if (cache) return cache;
  ensureDataDir();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      cache = {
        properties:
          Array.isArray(parsed.properties) && parsed.properties.length > 0
            ? parsed.properties
            : SEED_PROPERTIES,
        projects:
          Array.isArray(parsed.projects) && parsed.projects.length > 0
            ? parsed.projects
            : SEED_PROJECTS,
        testimonials:
          Array.isArray(parsed.testimonials) && parsed.testimonials.length > 0
            ? parsed.testimonials
            : SEED_TESTIMONIALS,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : SEED_INQUIRIES,
      };
      return cache;
    } catch {
      // Fallback to fresh seed if corrupted
    }
  }
  cache = {
    properties: structuredClone(SEED_PROPERTIES),
    projects: structuredClone(SEED_PROJECTS),
    testimonials: structuredClone(SEED_TESTIMONIALS),
    users: [],
    inquiries: structuredClone(SEED_INQUIRIES),
  };
  saveDb(cache);
  return cache;
}

export function saveDb(next: DatabaseSchema): void {
  ensureDataDir();
  cache = next;
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function safeEqualSecret(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function sanitizeUser(user: StoredUser): UserAccount {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    wishlist: user.wishlist,
    createdAt: user.createdAt,
  };
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/images/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function createInquiryRecord(input: {
  propertyId?: string;
  propertyTitle?: string;
  inquiryType: InquiryType;
  name: string;
  email: string;
  phone: string;
  message: string;
  preferredDate?: string;
  valuationDetails?: ValuationDetails;
}): Inquiry {
  const db = loadDb();
  const inquiry: Inquiry = {
    id: `inq-${crypto.randomBytes(4).toString('hex')}`,
    propertyId: input.propertyId,
    propertyTitle: input.propertyTitle,
    inquiryType: input.inquiryType,
    name: input.name,
    email: input.email,
    phone: input.phone,
    message: input.message,
    preferredDate: input.preferredDate,
    valuationDetails: input.valuationDetails,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  db.inquiries.unshift(inquiry);
  saveDb(db);
  return inquiry;
}

export function updateInquiryStatus(id: string, status: InquiryStatus): Inquiry | null {
  const db = loadDb();
  const target = db.inquiries.find((i) => i.id === id);
  if (!target) return null;
  target.status = status;
  saveDb(db);
  return target;
}
