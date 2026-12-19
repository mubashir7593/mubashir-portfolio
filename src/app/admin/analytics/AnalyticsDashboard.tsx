"use client";

import { useMemo, useState } from "react";

type AnalyticsEvent = {
  visitor_id: string;
  page_path: string;
  project_slug: string | null;
  referrer_host: string | null;
  device_type: string;
  created_at: string;
};

type Range = 7 | 30 | 90;

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function AnalyticsDashboard({
  events,
  loadError,
}: {
  events: AnalyticsEvent[];
  loadError: string | null;
}) {
  const [range, setRange] = useState<Range>(30);

  const analytics = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - range + 1);
    start.setHours(0, 0, 0, 0);

    const filtered = events.filter((event) => {
      const date = new Date(event.created_at);
      return !Number.isNaN(date.getTime()) && date >= start && date <= now;
    });

    const visitors = new Set(filtered.map((event) => event.visitor_id)).size;

    const countBy = (values: string[]) => {
      const counts = new Map<string, number>();
      values.forEach((value) => {
        counts.set(value, (counts.get(value) || 0) + 1);
      });

      return Array.from(counts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);
    };

    const daily = Array.from({ length: range }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const key = date.toISOString().slice(0, 10);

      return {
        key,
        label: date.toLocaleDateString("en-PK", {
          day: "numeric",
          month: range === 7 ? "short" : undefined,
        }),
        count: filtered.filter(
          (event) => event.created_at.slice(0, 10) === key
        ).length,
      };
    });

    return {
      filtered,
      visitors,
      pageViews: filtered.length,
      pages: countBy(filtered.map((event) => event.page_path || "/")),
      projects: countBy(
        filtered
          .map((event) => event.project_slug)
          .filter((value): value is string => Boolean(value))
      ),
      sources: countBy(
        filtered.map((event) => event.referrer_host || "Direct")
      ),
      devices: countBy(
        filtered.map((event) => {
          const value = event.device_type || "unknown";
          return value.charAt(0).toUpperCase() + value.slice(1);
        })
      ),
      daily,
    };
  }, [events, range]);

  const maxDaily = Math.max(1, ...analytics.daily.map((item) => item.count));

  const statCards = [
    {
      label: "Unique Visitors",
      value: analytics.visitors,
      icon: "bi-people",
      color: "text-primary",
      bg: "bg-primary-subtle",
    },
    {
      label: "Page Views",
      value: analytics.pageViews,
      icon: "bi-eye",
      color: "text-success",
      bg: "bg-success-subtle",
    },
    {
      label: "Popular Pages",
      value: analytics.pages.length,
      icon: "bi-file-earmark-text",
      color: "text-warning-emphasis",
      bg: "bg-warning-subtle",
    },
    {
      label: "Project Views",
      value: analytics.projects.reduce((sum, item) => sum + item.count, 0),
      icon: "bi-folder2-open",
      color: "text-info",
      bg: "bg-info-subtle",
    },
  ];

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="small fw-bold text-primary">
            ADMINISTRATION / ANALYTICS
          </div>
          <h1 className="h2 fw-bold text-dark mt-2 mb-1">
            Website Analytics
          </h1>
          <p className="text-secondary mb-0">
            Understand your portfolio traffic and visitor activity.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <label htmlFor="analytics-range" className="small fw-semibold">
            Date range
          </label>
          <select
            id="analytics-range"
            className="form-select"
            style={{ width: 150 }}
            value={range}
            onChange={(event) => setRange(Number(event.target.value) as Range)}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {loadError ? (
        <div className="alert alert-danger">
          <strong>Analytics data could not be loaded.</strong>
          <div className="small mt-1">{loadError}</div>
          Check the analytics_events table and its admin SELECT policy.
        </div>
      ) : (
        <>
          <div className="alert alert-light border d-flex align-items-center gap-2 mb-4">
            <i className="bi bi-shield-check text-success fs-5" />
            <span className="small text-secondary">
              Privacy-conscious analytics. No names, email addresses or IP
              addresses are stored. Data shown is based on recorded page views.
            </span>
          </div>

          <div className="row g-3 mb-4">
            {statCards.map((card) => (
              <div className="col-12 col-sm-6 col-xl-3" key={card.label}>
                <div className="admin-stat-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="small fw-semibold text-secondary">
                      {card.label}
                    </span>
                    <div className={`admin-stat-icon ${card.bg} ${card.color}`}>
                      <i className={`bi ${card.icon}`} />
                    </div>
                  </div>
                  <div className="display-6 fw-bold text-dark mt-3">
                    {formatNumber(card.value)}
                  </div>
                  <small className="text-secondary">
                    Last {range} days
                  </small>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4 mb-4">
            <div className="col-12">
              <section className="admin-recent-card p-4">
                <div className="d-flex flex-wrap justify-content-between gap-2 mb-4">
                  <div>
                    <h2 className="h5 fw-bold mb-1">Traffic Overview</h2>
                    <p className="small text-secondary mb-0">
                      Page views recorded per day.
                    </p>
                  </div>
                  <span className="badge text-bg-light">
                    {analytics.pageViews} views
                  </span>
                </div>

                {analytics.pageViews === 0 ? (
                  <p className="text-secondary text-center py-5 mb-0">
                    No page views recorded in this date range.
                  </p>
                ) : (
                  <div
                    className="d-flex align-items-end gap-1 gap-md-2"
                    style={{ height: 220 }}
                  >
                    {analytics.daily.map((day) => (
                      <div
                        key={day.key}
                        className="flex-fill d-flex flex-column align-items-center justify-content-end h-100"
                        title={`${day.key}: ${day.count} views`}
                        style={{ minWidth: 0 }}
                      >
                        <small className="text-secondary mb-1">
                          {day.count || ""}
                        </small>
                        <div
                          className="w-100 rounded-top bg-primary"
                          style={{
                            height: `${Math.max(
                              day.count > 0 ? 5 : 0,
                              (day.count / maxDaily) * 145
                            )}px`,
                            maxWidth: 36,
                            opacity: day.count > 0 ? 1 : 0.12,
                          }}
                        />
                        {(range === 7 || day.key.endsWith("-01") ||
                          day.key.endsWith("-15")) && (
                          <small
                            className="text-secondary mt-2"
                            style={{ fontSize: 10 }}
                          >
                            {day.label}
                          </small>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div className="col-12 col-xl-6">
              <section className="admin-recent-card p-4 h-100">
                <h2 className="h5 fw-bold mb-1">Popular Pages</h2>
                <p className="small text-secondary mb-3">
                  Most visited website pages.
                </p>
                {analytics.pages.length === 0 ? (
                  <p className="text-secondary small">No page data available.</p>
                ) : (
                  analytics.pages.map((item) => (
                    <div key={item.name} className="mb-3">
                      <div className="d-flex justify-content-between gap-2 mb-1">
                        <span className="small fw-semibold text-break">
                          {item.name}
                        </span>
                        <span className="small text-secondary">
                          {item.count}
                        </span>
                      </div>
                      <div className="progress" style={{ height: 7 }}>
                        <div
                          className="progress-bar"
                          style={{
                            width: `${(item.count / analytics.pageViews) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </section>
            </div>

            <div className="col-12 col-xl-6">
              <section className="admin-recent-card p-4 h-100">
                <h2 className="h5 fw-bold mb-1">Popular Projects</h2>
                <p className="small text-secondary mb-3">
                  Project detail page visits.
                </p>
                {analytics.projects.length === 0 ? (
                  <p className="text-secondary small">
                    No project detail views recorded yet.
                  </p>
                ) : (
                  analytics.projects.map((item) => (
                    <div
                      key={item.name}
                      className="d-flex justify-content-between align-items-center border-bottom py-2 gap-2"
                    >
                      <span className="small fw-semibold text-break">
                        <i className="bi bi-folder me-2 text-primary" />
                        {item.name}
                      </span>
                      <span className="badge text-bg-light">
                        {item.count} views
                      </span>
                    </div>
                  ))
                )}
              </section>
            </div>

            <div className="col-12 col-xl-6">
              <section className="admin-recent-card p-4 h-100">
                <h2 className="h5 fw-bold mb-1">Traffic Sources</h2>
                <p className="small text-secondary mb-3">
                  Where visitors came from.
                </p>
                {analytics.sources.length === 0 ? (
                  <p className="text-secondary small">No source data available.</p>
                ) : (
                  analytics.sources.map((item) => (
                    <div
                      key={item.name}
                      className="d-flex justify-content-between border-bottom py-2 gap-2"
                    >
                      <span className="small text-break">
                        <i className="bi bi-globe me-2 text-primary" />
                        {item.name}
                      </span>
                      <strong className="small">{item.count}</strong>
                    </div>
                  ))
                )}
              </section>
            </div>

            <div className="col-12 col-xl-6">
              <section className="admin-recent-card p-4 h-100">
                <h2 className="h5 fw-bold mb-1">Devices</h2>
                <p className="small text-secondary mb-3">
                  Visitor device categories.
                </p>
                {analytics.devices.length === 0 ? (
                  <p className="text-secondary small">No device data available.</p>
                ) : (
                  analytics.devices.map((item) => (
                    <div
                      key={item.name}
                      className="d-flex justify-content-between align-items-center border-bottom py-2"
                    >
                      <span className="small">
                        <i
                          className={`bi ${
                            item.name === "Mobile"
                              ? "bi-phone"
                              : item.name === "Tablet"
                                ? "bi-tablet"
                                : "bi-laptop"
                          } me-2 text-primary`}
                        />
                        {item.name}
                      </span>
                      <strong className="small">{item.count}</strong>
                    </div>
                  ))
                )}
              </section>
            </div>
          </div>

          <section className="admin-recent-card p-4">
            <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h2 className="h5 fw-bold mb-1">Recent Page Views</h2>
                <p className="small text-secondary mb-0">
                  Latest recorded visitor activity.
                </p>
              </div>
              <span className="badge text-bg-light">
                {Math.min(analytics.filtered.length, 10)} shown
              </span>
            </div>

            {analytics.filtered.length === 0 ? (
              <p className="text-secondary small mb-0">
                No visitor activity in this date range.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Page</th>
                      <th>Device</th>
                      <th>Source</th>
                      <th>Date & Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.filtered.slice(0, 10).map((event, index) => (
                      <tr key={`${event.created_at}-${index}`}>
                        <td className="fw-semibold">{event.page_path}</td>
                        <td className="text-secondary text-capitalize">
                          {event.device_type}
                        </td>
                        <td className="text-secondary">
                          {event.referrer_host || "Direct"}
                        </td>
                        <td className="text-secondary small">
                          {new Date(event.created_at).toLocaleString("en-PK", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="small text-secondary mt-3">
            Note: Unique visitors are estimated using anonymous browser IDs.
            The dashboard currently analyzes up to the latest 10,000 events
            fetched from the database.
          </p>
        </>
      )}
    </>
  );
}
