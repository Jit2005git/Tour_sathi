export type TripType = 'flight' | 'train';

export type FlightStatus = 'scheduled' | 'on_time' | 'boarding' | 'in_transit' | 'delayed' | 'landed';

export type PackingCategory = 'documents' | 'electronics' | 'clothing' | 'toiletries' | 'essentials';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  category?: PackingCategory;
  quantity?: number;
}

export interface TravelMilestone {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  icon: string;
  completed: boolean;
  notes?: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: 'ticket' | 'passport' | 'hotel' | 'insurance' | 'note';
  referenceNumber: string;
  details: string;
  dateAdded: string;
}

export interface DestinationIntel {
  city: string;
  country: string;
  timezone: string; // e.g. "America/New_York" or "Asia/Tokyo"
  utcOffset: number; // in hours from UTC, e.g. -4 or +9
  currencyCode: string; // e.g. "USD", "JPY", "EUR", "GBP", "INR"
  currencyRateToUSD: number; // e.g. 155 for JPY, 0.92 for EUR
  weatherTempF: number;
  weatherTempC: number;
  weatherCondition: string; // e.g. "Sunny", "Light Showers", "Overcast"
  weatherIcon: string;
  emergencyNumber: string;
  transitTip: string;
}

export interface Trip {
  id: string;
  type: TripType;
  flightNumber: string; // e.g. "UA 2420" or "Amtrak 171"
  airline: string; // e.g. "United Airlines"
  origin: string; // e.g. "SFO"
  originCity: string; // e.g. "San Francisco"
  originAirportName?: string;
  destination: string; // e.g. "JFK"
  destinationCity: string; // e.g. "New York"
  destinationAirportName?: string;
  date: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  departureTime: string; // e.g. "08:45" (24h or formatted)
  arrivalTime: string; // e.g. "17:15"
  duration: string; // e.g. "5h 30m"
  status: FlightStatus;
  statusDetail?: string; // e.g. "On time • Boarding in 35m"
  cost: number;
  currency: string;
  leaveByTime: string;
  gate: string;
  terminal: string;
  boardingTime: string;
  seat: string; // e.g. "12B"
  seatClass: 'Economy' | 'Premium Economy' | 'Business' | 'First Class';
  boardingGroup: string; // e.g. "Group 2"
  bookingRef: string; // e.g. "HK942L"
  eTicketNumber?: string;
  baggageAllowance: string; // e.g. "2 Checked Bags (23kg each) + 1 Carry-on"
  currentMilestoneIndex: number; // 0 to 6
  milestones: TravelMilestone[];
  destinationIntel: DestinationIntel;
  weatherInfo?: string;
  rideInfo?: string;
  checkinDeadline?: string;
  checklist: ChecklistItem[];
  documents: DocumentItem[];
  notes?: string;
}

export type AppTheme = 'paper' | 'dark' | 'sunset';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  membershipTier: string; // e.g. 'Premier Voyager', 'First Class Gold', 'Club Member'
  homeAirport: string; // e.g. 'SFO'
  frequentFlyerNo: string; // e.g. 'MP-8921049'
  createdAt: string;
}

export interface UserSettings {
  profileName: string;
  profileEmail: string;
  avatarUrl: string;
  theme: AppTheme;
  leaveByReminder: boolean;
  checkInReminder: boolean;
  delayAlerts: boolean;
  soundEffects: boolean;
  tempUnit: 'C' | 'F';
  currency: '₹' | '$' | '€' | '£' | '¥';
  geminiApiKey?: string;
}

export interface TravelNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'alert' | 'info' | 'milestone';
  read: boolean;
}

export type NavTab = 'home' | 'details' | 'calendar' | 'packing' | 'concierge' | 'settings';
