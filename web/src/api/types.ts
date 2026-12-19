// Mirrors the backend DTOs in LawnCareApp/Dtos. Enums arrive as strings, and
// scheduledDate and paidOn are plain calendar dates like "2026-12-19".

export const jobStatuses = ["Scheduled", "Completed", "Cancelled"] as const;
export const recurrencePatterns = ["None", "Weekly", "Biweekly"] as const;
export const paymentMethods = ["Cash", "Venmo", "Check", "Zelle", "DirectDeposit"] as const;

export type JobStatus = (typeof jobStatuses)[number];
export type RecurrencePattern = (typeof recurrencePatterns)[number];
export type PaymentMethod = (typeof paymentMethods)[number];

export interface AuthResponse {
  token: string;
  expiresAt: string;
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
  status: JobStatus;
  recurrence: RecurrencePattern;
  notes: string | null;
}

export interface PaymentInput {
  amount: number;
  method: PaymentMethod;
  paidOn: string;
}

export interface Client extends ClientInput {
  id: number;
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
