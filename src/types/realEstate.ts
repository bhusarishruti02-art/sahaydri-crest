export type ListingType = 'buy' | 'rent';

export type PropertyCategory = 'Residential' | 'Commercial';

export type PropertyType =
  | 'Villa / Bungalow'
  | 'Apartment'
  | 'Row House'
  | 'Residential Plot'
  | 'Commercial Office'
  | 'Retail Showroom'
  | 'Commercial Complex'
  | 'Industrial / Warehouse';

export type PropertyStatus = 'available' | 'reserved' | 'sold';

export interface VirtualTourRoom {
  name: string;
  image: string;
  description: string;
}

export interface Property {
  id: string;
  referenceCode: string;
  title: string;
  subtitle: string;
  location: string;
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  price: number;
  listingType: ListingType;
  category: PropertyCategory;
  propertyType: PropertyType;
  status: PropertyStatus;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  lotSqft: number;
  yearBuilt: number;
  architect: string;
  description: string;
  highlights: string[];
  amenities: string[];
  images: string[];
  virtualTourRooms: VirtualTourRoom[];
  featured: boolean;
  trending: boolean;
  createdAt: string;
}

export interface LuxuryProject {
  id: string;
  title: string;
  location: string;
  architect: string;
  completion: string;
  startingPrice: number;
  unitsAvailable: number;
  summary: string;
  image: string;
  status: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  city: string;
  acquisition: string;
  quote: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'member' | 'admin';
  wishlist: string[];
  createdAt: string;
}

export type InquiryType = 'viewing' | 'general' | 'valuation' | 'whatsapp';

export type InquiryStatus = 'new' | 'contacted' | 'scheduled' | 'archived';

export interface ValuationDetails {
  address: string;
  propertyType: string;
  estimatedValue: string;
  areaSqft: string;
}

export interface Inquiry {
  id: string;
  propertyId?: string;
  propertyTitle?: string;
  inquiryType: InquiryType;
  name: string;
  email: string;
  phone: string;
  message: string;
  preferredDate?: string;
  valuationDetails?: ValuationDetails;
  status: InquiryStatus;
  createdAt: string;
}

export interface AdminStatus {
  claimed: boolean;
  envConfigured: boolean;
}
