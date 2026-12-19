// Mirrors the backend DTOs in LawnCareApp/Dtos exactly, including enum values
// as strings (JsonStringEnumConverter is configured on the backend).

export type JobStatus = "Scheduled" | "Completed" | "Cancelled";
export type RecurrencePattern = "None" | "Weekly" | "Biweekly";
export type PaymentMethod = "Cash" | "Venmo" | "Check" | "Zelle" | "DirectDeposit";

export interface Client {
  id: number;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string | null;
  createdAt: string;
}

export interface Property {
  id: number;
  clientId: number;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  accessNotes: string | null;
  createdAt: string;
}

export interface Job {
  id: number;
  propertyId: number;
  scheduledDate: string;
  status: JobStatus;
  recurrence: RecurrencePattern;
  notes: string | null;
  createdAt: string;
}

export interface Payment {
  id: number;
  jobId: number;
  amount: number;
  method: PaymentMethod;
  paidOn: string;
  createdAt: string;
}
