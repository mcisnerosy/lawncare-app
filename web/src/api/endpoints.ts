import { apiFetch } from "./client";
import type {
  AccessToken, Client, ClientInput, Job, JobInput, Payment, PaymentInput, Property, PropertyInput,
} from "./types";

export const login = (username: string, password: string) =>
  apiFetch<AccessToken>("/api/auth/login", "POST", { username, password });

export const logout = () => apiFetch<void>("/api/auth/logout", "POST");

export const changePassword = (currentPassword: string, newPassword: string) =>
  apiFetch<AccessToken>("/api/auth/change-password", "POST", { currentPassword, newPassword });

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
export const jobsApi = createResource<Job, JobInput & { propertyId: number }, JobInput>("/api/jobs");
export const paymentsApi = createResource<Payment, PaymentInput & { jobId: number }, PaymentInput>("/api/payments");

export const generateOccurrences = (jobId: number, count: number) =>
  apiFetch<Job[]>(`/api/jobs/${jobId}/generate-occurrences`, "POST", { count });
