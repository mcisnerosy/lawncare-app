import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getClients, getProperties, getJobs, getPayments } from "../api/endpoints";
import type { Client, Property, Job, Payment } from "../api/types";
import { Skeleton } from "../components/Skeleton";
import "./DashboardPage.css";

interface DashboardData {
  clients: Client[];
  properties: Property[];
  jobs: Job[];
  payments: Payment[];
}

function isWithinNextWeek(scheduledDate: string): boolean {
  const date = new Date(scheduledDate);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const weekFromNow = new Date(startOfToday);
  weekFromNow.setDate(weekFromNow.getDate() + 7);

  return date >= startOfToday && date <= weekFromNow;
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getClients(), getProperties(), getJobs(), getPayments()])
      .then(([clients, properties, jobs, payments]) => setData({ clients, properties, jobs, payments }))
      .catch(() => setError("Couldn't load dashboard data. Try refreshing."));
  }, []);

  if (error) {
    return <p className="dashboard-error">{error}</p>;
  }

  const propertyById = new Map(data?.properties.map((p) => [p.id, p]));
  const clientById = new Map(data?.clients.map((c) => [c.id, c]));
  const paidJobIds = new Set(data?.payments.map((p) => p.jobId));

  const activeJobsCount = data?.jobs.filter((j) => j.status === "Scheduled").length ?? 0;
  const overdueJobs = data?.jobs.filter((j) => j.status === "Completed" && !paidJobIds.has(j.id)) ?? [];

  const upcomingJobs = (data?.jobs ?? [])
    .filter((j) => isWithinNextWeek(j.scheduledDate))
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));

  function describeJob(job: Job): string {
    const property = propertyById.get(job.propertyId);
    const client = property ? clientById.get(property.clientId) : undefined;
    const clientName = client ? `${client.firstName} ${client.lastName}` : "Unknown client";
    const address = property ? property.street : "Unknown property";
    return `${clientName} — ${address}`;
  }

  return (
    <div>
      <h1 className="dashboard-title">Dashboard</h1>

      <div className="counter-grid">
        <div className="counter-cell">
          <div className="counter-label">Clients</div>
          {data ? <div className="counter-value">{data.clients.length}</div> : <Skeleton height="28px" />}
        </div>
        <div className="counter-cell">
          <div className="counter-label">Properties</div>
          {data ? <div className="counter-value">{data.properties.length}</div> : <Skeleton height="28px" />}
        </div>
        <div className="counter-cell">
          <div className="counter-label">Active jobs</div>
          {data ? <div className="counter-value">{activeJobsCount}</div> : <Skeleton height="28px" />}
        </div>
        <div className="counter-cell">
          <div className="counter-label">Overdue payments</div>
          {data ? <div className="counter-value">{overdueJobs.length}</div> : <Skeleton height="28px" />}
        </div>
      </div>

      <section className="dashboard-section">
        <h2>Overdue payments</h2>
        {!data && (
          <div className="row-list">
            <Skeleton height="20px" />
            <Skeleton height="20px" />
          </div>
        )}
        {data && overdueJobs.length === 0 && <p className="empty-state">Nothing overdue.</p>}
        {data && overdueJobs.length > 0 && (
          <div className="row-list">
            {overdueJobs.map((job) => (
              <div className="dashboard-row" key={job.id}>
                <span>{describeJob(job)}</span>
                <Link to="/payments" className="row-action">
                  Register
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>Jobs today and this week</h2>
        {!data && (
          <div className="row-list">
            <Skeleton height="20px" />
            <Skeleton height="20px" />
            <Skeleton height="20px" />
          </div>
        )}
        {data && upcomingJobs.length === 0 && <p className="empty-state">Nothing scheduled this week.</p>}
        {data && upcomingJobs.length > 0 && (
          <div className="row-list">
            {upcomingJobs.map((job) => (
              <div className="dashboard-row" key={job.id}>
                <span className="row-date">{formatDate(job.scheduledDate)}</span>
                <span>{describeJob(job)}</span>
                <span className={`row-status status-${job.status.toLowerCase()}`}>{job.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
