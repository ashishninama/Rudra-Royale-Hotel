export type GalleryCategory =
  | 'Rooms'
  | 'Reception'
  | 'Exterior'
  | 'Bathrooms'
  | 'Common Areas'
  | 'Food & Dining';

export interface HotelImageSlot {
  id: string;
  src: string;
  alt: string;
  label: string;
  recommendedRatio: string;
}

export interface RoomCategory {
  id: string;
  number: string;
  name: string;
  tagline: string;
  size: string;
  bed: string;
  highlights: string[];
  description: string;
  image: HotelImageSlot;
  secondaryImages: HotelImageSlot[];
  nightlyRate: number | null;
  rateNote: string;
}

export interface DiningHighlight {
  label: string;
  detail: string;
}

export interface MealTiming {
  name: string;
  hours: string;
  description: string;
}

export interface AmenityItem {
  id: string;
  name: string;
  note: string;
  iconKey:
    | 'wifi'
    | 'ac'
    | 'parking'
    | 'desk24'
    | 'roomService'
    | 'laundry'
    | 'butler'
    | 'luggage'
    | 'doctor'
    | 'geyser'
    | 'workDesk'
    | 'smoke'
    | 'firstAid';
}

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  title: string;
  caption: string;
  image: HotelImageSlot;
  aspectClass: string;
}

export interface RatingSource {
  id: string;
  sourceName: string;
  score: string;
  outOf: string;
  statsLine: string;
  note: string;
  platformUrl: string;
  platformLabel: string;
}

export interface GuestTestimonial {
  id: string;
  quote: string;
  guestName: string;
  source: string;
  stayLabel: string;
  rating?: number;
  sourceUrl?: string;
  tripType?: string;
  subRatings?: string;
}

export interface NearbyLandmark {
  name: string;
  category: string;
  distance: string;
  driveNote: string;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  verified: boolean;
}

export type PaymentMethodId = 'upi' | 'cards';

export interface EnabledPaymentMethods {
  upi: boolean;
  gpay: boolean;
  phonepe: boolean;
  paytm: boolean;
  anyUpi: boolean;
  cards: boolean;
}

export interface PaymentSettings {
  upiId: string;
  payeeName: string;
  qrImageUrl: string;
  paymentNote: string;
  enabledMethods: EnabledPaymentMethods;
}

export interface SiteContent {
  shortName: string;
  subName: string;
  name: string;
  category: string;
  tagline: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutParagraph: string;
  diningHeading: string;
  diningDescription: string;
  locationHeading: string;
  phoneDisplay: string;
  whatsappNumber: string;
  addressText: string;
  directionsUrl: string;
  footerDescription: string;
}

export type BookingStatus =
  | 'payment_pending'
  | 'verification_pending'
  | 'confirmed'
  | 'cancelled';

export interface BookingRecord {
  id: string;
  refId: string;
  guestName: string;
  phone: string;
  email: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  roomCategory: string;
  specialRequests: string;
  status: BookingStatus;
  paymentMethod?: string;
  utrRef?: string;
  createdAt: string;
}

export interface AdminConfigState {
  siteContent: SiteContent;
  rooms: RoomCategory[];
  galleryItems: GalleryItem[];
  mealTimings: MealTiming[];
  ratingSources: RatingSource[];
  roomRates: Record<string, { nightlyRate: number | null; rateNote: string }>;
  testimonials: GuestTestimonial[];
  photoOverrides: Record<string, string>;
  ratingLinks: Record<string, string>;
  paymentSettings: PaymentSettings;
  bookings: BookingRecord[];
}
