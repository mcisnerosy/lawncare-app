// Mirrors the backend DTOs in LawnCareApp/Dtos. Enums arrive as strings, and
// scheduledDate and paidOn are plain calendar dates like "2026-12-19".

export const jobStatuses = ["Requested", "Scheduled", "Completed", "Cancelled", "Declined"] as const;
export const visitPeriods = ["Morning", "Afternoon", "Evening"] as const;
export const recurrencePatterns = ["None", "Weekly", "Biweekly"] as const;
export const paymentMethods = ["Cash", "Venmo", "Check", "Zelle", "DirectDeposit"] as const;

// Reasons the API gives for refusing a visit request.
export const bookingProblems = [
  "PropertyNotFound", "DateUnavailable", "PropertyAlreadyBooked", "TooManyRequests", "SlotFull",
] as const;

export type VisitPeriod = (typeof visitPeriods)[number];
export type Role = "Admin" | "Client";
export type JobStatus = (typeof jobStatuses)[number];
export type RecurrencePattern = (typeof recurrencePatterns)[number];
export type PaymentMethod = (typeof paymentMethods)[number];

export interface AccessToken {
  token: string;
  role: Role;
}

export interface Invitation {
  firstName: string;
  // Null until the client has chosen one.
  username: string | null;
}

export interface ClientInput {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string | null;
}

export interface PropertyInput {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  accessNotes: string | null;
}

export interface JobInput {
  scheduledDate: string;
  period: VisitPeriod;
  status: JobStatus;
  recurrence: RecurrencePattern;
  notes: string | null;
}

export interface JobUpdate extends JobInput {
  // The status on screen when editing began. The API refuses the save if it changed since.
  previousStatus: JobStatus;
}

export interface PaymentInput {
  amount: number;
  method: PaymentMethod;
  paidOn: string;
}

export interface Client extends ClientInput {
  id: number;
  hasLogin: boolean;
}

export interface Property extends PropertyInput {
  id: number;
  clientId: number;
}

export interface Job extends JobInput {
  id: number;
  propertyId: number;
}

export interface Payment extends PaymentInput {
  id: number;
  jobId: number;
}

export interface Slot {
  date: string;
  period: VisitPeriod;
}

export interface DayAvailability {
  date: string;
  closedPeriods: VisitPeriod[];
}

export interface VisitRequest extends Slot {
  propertyId: number;
  notes: string | null;
}

export interface PortalVisit extends Slot {
  id: number;
  propertyId: number;
  status: JobStatus;
}

export interface Portal {
  firstName: string;
  properties: { id: number; street: string; city: string }[];
  visits: PortalVisit[];
  payments: { id: number; visitId: number; amount: number; method: PaymentMethod; paidOn: string }[];
}
