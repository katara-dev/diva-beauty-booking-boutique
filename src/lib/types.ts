// Shared data shapes. These mirror the tables a future backend would hold.
export interface Category {
  id: string;
  name: string;
  blurb: string;
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number; // INR
  duration: number; // minutes
  enabled: boolean;
  featured?: boolean;
}

export type PackageType =
  | "combo"
  | "multi"
  | "hair-skin"
  | "party"
  | "engagement"
  | "bridal"
  | "pre-bridal";

export interface Package {
  id: string;
  name: string;
  type: PackageType;
  description: string;
  serviceIds: string[];
  originalPrice: number;
  price: number;
  featured?: boolean;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  bio: string;
  categoryIds: string[];
  workingDays: number[]; // 0 = Sunday
  active: boolean;
}

export type AppointmentStatus = "upcoming" | "completed" | "cancelled";

export interface BookingItem {
  kind: "service" | "package";
  refId: string;
  name: string;
  price: number;
  duration: number;
}

export interface Appointment {
  id: string;
  items: BookingItem[];
  staffId: string | null;
  date: string; // yyyy-MM-dd
  time: string; // HH:mm
  duration: number;
  customer: { name: string; phone: string; email: string; notes: string };
  subtotal: number;
  discount: number;
  offerCode: string | null;
  total: number;
  advance: number;
  balance: number;
  paymentMethod: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface DayHours {
  closed: boolean;
  open: string; // HH:mm
  close: string;
}

export interface ScheduleBlock {
  id: string;
  date: string;
  from: string | null; // null = whole day
  to: string | null;
  reason: string;
}

export interface Settings {
  hours: DayHours[]; // index 0 = Sunday
  slotMinutes: number;
  advanceType: "percent" | "fixed";
  advanceValue: number;
  blocks: ScheduleBlock[];
}

export interface Offer {
  id: string;
  title: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  validFrom: string;
  validTo: string;
  active: boolean;
}

export interface Db {
  categories: Category[];
  services: Service[];
  packages: Package[];
  staff: Staff[];
  appointments: Appointment[];
  settings: Settings;
  offers: Offer[];
}
