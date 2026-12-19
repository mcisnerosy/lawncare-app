import { apiFetch } from "./client";
import type { Client, Property, Job, Payment } from "./types";

export const getClients = () => apiFetch<Client[]>("/api/clients");
export const getProperties = () => apiFetch<Property[]>("/api/properties");
export const getJobs = () => apiFetch<Job[]>("/api/jobs");
export const getPayments = () => apiFetch<Payment[]>("/api/payments");
