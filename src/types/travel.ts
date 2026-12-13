export type UserRole = 'user' | 'admin';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface ItineraryDay {
  day: number;
  title: string;
  summary: string;
}

export interface Attraction {
  id: number;
  destinationId: number;
  name: string;
  area: string;
  category: string;
  visitDuration: string;
  entryFee: string;
  description: string;
}

export interface Hotel {
  id: number;
  destinationId: number;
  hotelName: string;
  neighborhood: string;
  starRating: number;
  guestRating: number;
  roomType: string;
  boardBasis: string;
  checkInTime: string;
  checkOutTime: string;
  pricePerNight: number;
  amenities: string[];
  destinationTitle?: string;
  destinationSlug?: string;
  destinationCountry?: string;
  destinationLocation?: string;
  destinationImageUrl?: string;
  destinationDurationNights?: number;
}

export interface Destination {
  id: number;
  slug: string;
  title: string;
  location: string;
  country: string;
  category: string;
  durationDays: number;
  durationNights: number;
  pricePerPerson: number;
  rating: number;
  reviewCount: number;
  isPopular: boolean;
  isFeaturedPackage: boolean;
  imageUrl: string;
  shortDescription: string;
  description: string;
  bestTime: string;
  highlights: string[];
  inclusions: string[];
  itinerary: ItineraryDay[];
  createdAt: string;
}

export interface Flight {
  id: number;
  destinationId: number;
  airlineName: string;
  airlineCode: string;
  flightNumber: string;
  originCity: string;
  originCode: string;
  destinationAirport: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  durationText: string;
  stops: number;
  cabinClass: string;
  ticketPrice: number;
  seatsAvailable: number;
  createdAt: string;
  destinationTitle?: string;
  destinationSlug?: string;
  destinationCountry?: string;
  destinationLocation?: string;
  destinationImageUrl?: string;
  destinationMinHotelPrice?: number;
}

export interface PublicUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  bookingCount?: number;
}

export interface Booking {
  id: number;
  bookingReference: string;
  userId: number;
  destinationId: number;
  flightId: number | null;
  flightSummary: string;
  flightPrice: number;
  hotelId: number | null;
  hotelSummary: string;
  hotelPrice: number;
  travelDate: string;
  travellers: number;
  unitPrice: number;
  taxesAmount: number;
  totalPrice: number;
  contactPhone: string;
  specialRequests: string;
  status: BookingStatus;
  createdAt: string;
  destinationTitle?: string;
  destinationSlug?: string;
  destinationLocation?: string;
  destinationCountry?: string;
  destinationImageUrl?: string;
  destinationDurationDays?: number;
  destinationDurationNights?: number;
  destinationInclusions?: string[];
  userName?: string;
  userEmail?: string;
}

export interface Review {
  id: number;
  destinationId: number | null;
  authorName: string;
  authorCity: string;
  tripLabel: string;
  rating: number;
  quote: string;
  createdAt: string;
}
