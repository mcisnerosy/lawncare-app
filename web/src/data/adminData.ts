import { useOutletContext } from "react-router-dom";
import { clientsApi, jobsApi, paymentsApi, propertiesApi } from "../api/endpoints";
import type { Client, Job, Payment, Property } from "../api/types";
import { formatDate } from "../i18n/format";

export interface AdminData {
  clients: Client[];
  properties: Property[];
  jobs: Job[];
  payments: Payment[];
  // Completed jobs with no payment recorded.
  unpaidJobs: Job[];
  clientName: (clientId: number) => string;
  propertyName: (propertyId: number) => string;
  jobName: (jobId: number) => string;
}

// One business fits comfortably in memory, so every screen shares this single load
// and looks names up here instead of making its own requests.
export async function loadAdminData(): Promise<AdminData>
{
  const [clients, properties, jobs, payments] = await Promise.all([
    clientsApi.list(), propertiesApi.list(), jobsApi.list(), paymentsApi.list(),
  ]);

  const clientById = new Map(clients.map((client) => [client.id, client]));
  const propertyById = new Map(properties.map((property) => [property.id, property]));
  const jobById = new Map(jobs.map((job) => [job.id, job]));
  const paidJobIds = new Set(payments.map((payment) => payment.jobId));

  function clientName(clientId: number): string
  {
    const client = clientById.get(clientId);
    return client ? `${client.firstName} ${client.lastName}` : "";
  }

  function propertyName(propertyId: number): string
  {
    const property = propertyById.get(propertyId);
    return property ? `${clientName(property.clientId)}, ${property.street}` : "";
  }

  function jobName(jobId: number): string
  {
    const job = jobById.get(jobId);
    return job ? `${formatDate(job.scheduledDate)}, ${propertyName(job.propertyId)}` : "";
  }

  return {
    clients: clients.sort((a, b) => clientName(a.id).localeCompare(clientName(b.id))),
    properties: properties.sort((a, b) => propertyName(a.id).localeCompare(propertyName(b.id))),
    jobs: jobs.sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate)),
    payments: payments.sort((a, b) => b.paidOn.localeCompare(a.paidOn)),
    unpaidJobs: jobs.filter((job) => job.status === "Completed" && !paidJobIds.has(job.id)),
    clientName,
    propertyName,
    jobName,
  };
}

export interface AdminContext {
  data: AdminData;
  // Reloads the shared data after a change and announces the result.
  refresh: (message: string) => Promise<void>;
  announce: (message: string) => void;
  announceError: (message: string) => void;
}

export const useAdmin = () => useOutletContext<AdminContext>();
