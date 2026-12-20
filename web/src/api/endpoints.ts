import { apiFetch } from "./client";
import type {
  AccessToken, Client, ClientInput, DayAvailability, Invitation, Job, JobInput, JobUpdate, Payment, PaymentInput, Portal, PortalVisit,
  Property, PropertyInput, Slot, VisitPeriod, VisitRequest,
} from "./types";

export const login = (username: string, password: string) =>
  apiFetch<AccessToken>("/api/auth/login", "POST", { username, password });

export const logout = () => apiFetch<void>("/api/auth/logout", "POST");

export const changePassword = (currentPassword: string, newPassword: string) =>
  apiFetch<AccessToken>("/api/auth/change-password", "POST", { currentPassword, newPassword });

export const checkInvitation = (token: string) =>
  apiFetch<Invitation>("/api/auth/check-invitation", "POST", { token });

export const acceptInvitation = (token: string, password: string, username: string | null) =>
  apiFetch<AccessToken>("/api/auth/accept-invitation", "POST", { token, password, username });

// All four resources share the same routes. Updates leave out the parent id
// because the API does not allow moving a record to another parent.
function createResource<Entity, CreateInput, UpdateInput>(path: string)
{
  return {
    list: () => apiFetch<Entity[]>(path),
    create: (input: CreateInput) => apiFetch<Entity>(path, "POST", input),
    update: (id: number, input: UpdateInput) => apiFetch<void>(`${path}/${id}`, "PUT", input),
    remove: (id: number) => apiFetch<void>(`${path}/${id}`, "DELETE"),
  };
}

export const clientsApi = createResource<Client, ClientInput, ClientInput>("/api/clients");
export const propertiesApi = createResource<Property, PropertyInput & { clientId: number }, PropertyInput>("/api/properties");
export const jobsApi = createResource<Job, JobInput & { propertyId: number }, JobUpdate>("/api/jobs");
export const paymentsApi = createResource<Payment, PaymentInput & { jobId: number }, PaymentInput>("/api/payments");

export const generateOccurrences = (jobId: number, count: number) =>
  apiFetch<Job[]>(`/api/jobs/${jobId}/generate-occurrences`, "POST", { count });

export const answerRequest = (jobId: number, answer: "approve" | "decline") =>
  apiFetch<void>(`/api/jobs/${jobId}/${answer}`, "POST");

export const createInvitation = (clientId: number) =>
  apiFetch<{ token: string }>(`/api/clients/${clientId}/invitation`, "POST");

export const getAvailability = () => apiFetch<DayAvailability[]>("/api/availability");
export const setClosedPeriods = (date: string, closedPeriods: VisitPeriod[]) =>
  apiFetch<void>(`/api/availability/${date}`, "PUT", { closedPeriods });

// Client portal
export const getPortal = () => apiFetch<Portal>("/api/portal");
export const getOpenSlots = () => apiFetch<Slot[]>("/api/portal/slots");
export const requestVisit = (request: VisitRequest) => apiFetch<PortalVisit>("/api/portal/visits", "POST", request);
export const cancelVisit = (visitId: number) => apiFetch<void>(`/api/portal/visits/${visitId}/cancel`, "POST");
