"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";
 
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);
 
type Invoice = {
  InvoiceId: number;
  CustomerName: string;
  StartDate: string;
  ServicePeriod: string;
  InvoiceIdentifier: string;
  TotalAmount: number | string;
};
 
// ─── Palette ───────────────────────────────────────────────────────────────
const COLORS = [
  "#2563EB", "#0EA5E9", "#06B6D4", "#6366F1",
  "#8B5CF6", "#A78BFA", "#EC4899", "#F59E0B",
];
 
const css = `
 
  :root {
    --bg: #F5F7FA;
    --surface: #FFFFFF;
    --surface2: #F0F2F7;
    --border: rgba(0,0,0,0.08);
    --accent: #2563EB;
    --accent2: #6366F1;
    --text: #0F172A;
    --muted: #64748B;
    --success: #059669;
    --warn: #D97706;
  }
 
  * { box-sizing: border-box; margin: 0; padding: 0; }
 
  .reports-root {
    background: var(--bg);
    min-height: 100vh;
    font-family: 'DM Sans', sans-serif;
    color: var(--text);
    padding: 32px 36px 60px;
    /* Prevent content from overlapping a fixed/sticky app header.
       Adjust the padding-top value to match your header height (commonly 60-72px).
       This ensures KPI cards don't slide under the header when scrolling. */
    padding-top: 24px;
    isolation: isolate;
  }
 
  /* ── Header ── */
  .reports-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 36px;
    flex-wrap: wrap;
    gap: 16px;
    /* Not sticky — sits in normal flow so it doesn't conflict with app header */
    position: relative;
    z-index: 1;
  }
  .reports-title {
    font-family: 'Syne', sans-serif;
    font-size: 2.1rem;
    font-weight: 800;
    letter-spacing: -0.5px;
    background: linear-gradient(120deg, #1E3A8A 30%, #6366F1);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .reports-subtitle {
    color: var(--muted);
    font-size: 0.88rem;
    margin-top: 4px;
    font-weight: 300;
  }
 
  /* ── Controls ── */
  .controls {
    display: flex;
    gap: 12px;
    align-items: center;
    flex-wrap: wrap;
  }
  .select-wrap {
    position: relative;
  }
  .select-wrap select {
    appearance: none;
    background: var(--surface);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 9px 36px 9px 14px;
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.88rem;
    cursor: pointer;
    outline: none;
    transition: border-color 0.2s;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  }
  .select-wrap select:focus { border-color: var(--accent); }
  .select-wrap::after {
    content: '▾';
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--muted);
    pointer-events: none;
    font-size: 0.8rem;
  }
  .pill-group {
    display: flex;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  }
  .pill {
    padding: 9px 16px;
    font-size: 0.82rem;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    color: var(--muted);
    background: transparent;
    border: none;
    transition: background 0.15s, color 0.15s;
  }
  .pill.active {
    background: var(--accent);
    color: #fff;
    font-weight: 500;
  }
  .badge-loading {
    background: rgba(245,158,11,0.15);
    color: var(--warn);
    font-size: 0.78rem;
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid rgba(245,158,11,0.3);
  }
 
  /* ── KPI Cards ── */
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 16px;
    margin-bottom: 28px;
  }
  .kpi-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 20px 22px;
    position: relative;
    overflow: hidden;
    transition: border-color 0.2s, transform 0.2s;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  }
  .kpi-card:hover {
    border-color: rgba(99,102,241,0.4);
    transform: translateY(-2px);
  }
  .kpi-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    border-radius: 3px 3px 0 0;
  }
  .kpi-card.blue::before { background: linear-gradient(90deg, #2563EB, #6366F1); }
  .kpi-card.teal::before { background: linear-gradient(90deg, #06B6D4, #0EA5E9); }
  .kpi-card.green::before { background: linear-gradient(90deg, #10B981, #34D399); }
  .kpi-card.amber::before { background: linear-gradient(90deg, #F59E0B, #FBBF24); }
 
  .kpi-icon {
    font-size: 1.4rem;
    margin-bottom: 12px;
    display: block;
  }
  .kpi-value {
    font-family: 'Syne', sans-serif;
    font-size: 1.7rem;
    font-weight: 700;
    line-height: 1;
  }
  .kpi-label {
    color: var(--muted);
    font-size: 0.78rem;
    margin-top: 6px;
    font-weight: 300;
    letter-spacing: 0.4px;
    text-transform: uppercase;
  }
 
  /* ── Chart Grid ── */
  .chart-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 20px;
    margin-bottom: 20px;
  }
  .chart-grid-bottom {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 28px;
  }
  .chart-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 22px 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  }
  .chart-title {
    font-family: 'Syne', sans-serif;
    font-size: 0.95rem;
    font-weight: 700;
    margin-bottom: 18px;
    color: var(--text);
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .chart-title-dot {
    width: 8px; height: 8px; border-radius: 50%;
    display: inline-block;
  }
 
  /* ── Table ── */
  .table-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  }
  .table-header {
    padding: 18px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
  }
  .table-title {
    font-family: 'Syne', sans-serif;
    font-size: 0.95rem;
    font-weight: 700;
  }
  .table-count {
    background: rgba(99,102,241,0.15);
    color: #818CF8;
    font-size: 0.75rem;
    padding: 4px 10px;
    border-radius: 20px;
    border: 1px solid rgba(99,102,241,0.25);
  }
  .inv-table {
    width: 100%;
    border-collapse: collapse;
  }
  .inv-table thead th {
    padding: 12px 24px;
    text-align: left;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    color: var(--muted);
    background: var(--surface2);
    font-weight: 500;
  }
  .inv-table tbody tr {
    border-top: 1px solid var(--border);
    transition: background 0.15s;
  }
  .inv-table tbody tr:hover { background: var(--surface2); }
  .inv-table tbody td {
    padding: 13px 24px;
    font-size: 0.875rem;
  }
  .inv-id {
    color: var(--muted);
    font-size: 0.8rem;
    font-family: monospace;
  }
  .inv-customer {
    font-weight: 500;
  }
  .inv-identifier {
    color: #818CF8;
    font-size: 0.82rem;
    font-family: monospace;
  }
  .inv-amount {
    text-align: right;
    font-weight: 600;
    font-family: 'Syne', sans-serif;
    font-size: 0.92rem;
    color: var(--success);
  }
  .table-empty {
    text-align: center;
    padding: 48px;
    color: var(--muted);
    font-size: 0.9rem;
  }
 
  @media (max-width: 860px) {
    .chart-grid, .chart-grid-bottom { grid-template-columns: 1fr; }
    .reports-root { padding: 20px 18px 40px; }
    .reports-title { font-size: 1.6rem; }
  }
`;
 
// ── Chart default options ─────────────────────────────────────────────────
const baseOptions = (yPrefix = "$") => ({
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: "#1E293B",
      borderColor: "rgba(0,0,0,0.1)",
      borderWidth: 1,
      titleColor: "#94A3B8",
      bodyColor: "#F1F5F9",
      callbacks: {
        label: (ctx: any) => ` ${yPrefix}${Number(ctx.raw).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      },
    },
  },
  scales: {
    x: {
      grid: { color: "rgba(0,0,0,0.05)" },
      ticks: { color: "#94A3B8", font: { size: 11 } },
    },
    y: {
      grid: { color: "rgba(0,0,0,0.05)" },
      ticks: {
        color: "#94A3B8",
        font: { size: 11 },
        callback: (v: any) => `${yPrefix}${Number(v).toLocaleString()}`,
      },
    },
  },
});
 
const doughnutOptions = {
  responsive: true,
  cutout: "68%",
  plugins: {
    legend: {
      position: "bottom" as const,
      labels: { color: "#64748B", padding: 14, font: { size: 11 }, boxWidth: 10, borderRadius: 3 },
    },
    tooltip: {
      backgroundColor: "#1E293B",
      borderColor: "rgba(0,0,0,0.1)",
      borderWidth: 1,
      titleColor: "#94A3B8",
      bodyColor: "#F1F5F9",
      callbacks: {
        label: (ctx: any) => ` $${Number(ctx.raw).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      },
    },
  },
};
 
// ── Helpers ───────────────────────────────────────────────────────────────
// Returns [displayLabel, amount][] sorted chronologically
function aggregateMonthly(rows: Invoice[]): [string, number][] {
  // sortKey = "YYYY-MM" for correct chronological sort
  const map = new Map<string, { label: string; amount: number }>();
  for (const r of rows) {
    const d = new Date(r.StartDate);
    const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleString("en-US", { month: "short", year: "numeric" });
    const prev = map.get(sortKey);
    map.set(sortKey, { label, amount: (prev?.amount || 0) + (Number(r.TotalAmount) || 0) });
  }
  return Array.from(map.entries())
    .sort((a, b) => (a[0] > b[0] ? 1 : -1))
    .map(([, v]) => [v.label, v.amount]);
}
 
function aggregateQuarterly(rows: Invoice[]): [string, number][] {
  const map = new Map<string, { label: string; amount: number }>();
  for (const r of rows) {
    const d = new Date(r.StartDate);
    const q = Math.floor(d.getMonth() / 3) + 1;
    const sortKey = `${d.getFullYear()}-Q${q}`;
    const label = `Q${q} ${d.getFullYear()}`;
    const prev = map.get(sortKey);
    map.set(sortKey, { label, amount: (prev?.amount || 0) + (Number(r.TotalAmount) || 0) });
  }
  return Array.from(map.entries())
    .sort((a, b) => (a[0] > b[0] ? 1 : -1))
    .map(([, v]) => [v.label, v.amount]);
}
 
function aggregateYearly(rows: Invoice[]): [string, number][] {
  const map = new Map<string, number>();
  for (const r of rows) {
    const year = `${new Date(r.StartDate).getFullYear()}`;
    map.set(year, (map.get(year) || 0) + (Number(r.TotalAmount) || 0));
  }
  return Array.from(map.entries()).sort((a, b) => (a[0] > b[0] ? 1 : -1));
}
 
function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}
 
// ── Component ─────────────────────────────────────────────────────────────
export default function ReportsPage(): JSX.Element {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [period, setPeriod] = useState<"monthly" | "quarterly" | "yearly">("monthly");
 
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/invoices");
        const data = await res.json();
        if (Array.isArray(data)) setInvoices(data);
        else if (data?.rows && Array.isArray(data.rows)) setInvoices(data.rows);
        else setInvoices([]);
      } catch (err) {
        console.error("Failed to load invoices", err);
        setInvoices([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);
 
  const customers = useMemo(() => Array.from(new Set(invoices.map((i) => i.CustomerName))).sort(), [invoices]);
 
  const filtered = useMemo(
    () => (selectedCustomer ? invoices.filter((i) => i.CustomerName === selectedCustomer) : invoices),
    [invoices, selectedCustomer]
  );
 
  // KPIs
  const totalRevenue = useMemo(() => filtered.reduce((s, i) => s + (Number(i.TotalAmount) || 0), 0), [filtered]);
  const avgInvoice = useMemo(() => (filtered.length ? totalRevenue / filtered.length : 0), [filtered, totalRevenue]);
  const uniqueClients = useMemo(() => new Set(filtered.map((i) => i.CustomerName)).size, [filtered]);
  const topClientEntry = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of filtered) map.set(r.CustomerName, (map.get(r.CustomerName) || 0) + (Number(r.TotalAmount) || 0));
    let top = ["—", 0] as [string, number];
    map.forEach((v, k) => { if (v > top[1]) top = [k, v]; });
    return top;
  }, [filtered]);
 
  // Time series
  const monthly = useMemo(() => aggregateMonthly(filtered), [filtered]);
  const quarterly = useMemo(() => aggregateQuarterly(filtered), [filtered]);
  const yearly = useMemo(() => aggregateYearly(filtered), [filtered]);
 
  const timeSeries = period === "monthly" ? monthly : period === "quarterly" ? quarterly : yearly;
 
  // Donut – revenue per client (top 7 + others)
  const clientRevenue = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of filtered) map.set(r.CustomerName, (map.get(r.CustomerName) || 0) + (Number(r.TotalAmount) || 0));
    const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 7);
    const rest = sorted.slice(7).reduce((s, e) => s + e[1], 0);
    if (rest > 0) top.push(["Others", rest]);
    return top;
  }, [filtered]);
 
  // Bar – revenue per client
  const clientBar = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of filtered) map.set(r.CustomerName, (map.get(r.CustomerName) || 0) + (Number(r.TotalAmount) || 0));
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [filtered]);
 
  // Chart data
  const lineData = {
    labels: timeSeries.map((d) => d[0]),
    datasets: [{
      label: "Revenue",
      data: timeSeries.map((d) => d[1]),
      borderColor: "#6366F1",
      backgroundColor: "rgba(99,102,241,0.12)",
      borderWidth: 2.5,
      pointBackgroundColor: "#6366F1",
      pointRadius: 4,
      tension: 0.4,
      fill: true,
    }],
  };
 
  const clientBarData = {
    labels: clientBar.map((d) => d[0]),
    datasets: [{
      label: "Revenue",
      data: clientBar.map((d) => d[1]),
      backgroundColor: clientBar.map((_, i) => COLORS[i % COLORS.length]),
      borderRadius: 8,
    }],
  };
 
  const donutData = {
    labels: clientRevenue.map((d) => d[0]),
    datasets: [{
      data: clientRevenue.map((d) => d[1]),
      backgroundColor: clientRevenue.map((_, i) => COLORS[i % COLORS.length]),
      borderWidth: 2,
      borderColor: "#FFFFFF",
    }],
  };
 
  return (
    <>
      <style>{css}</style>
      <div className="reports-root">
        {/* Header */}
        <div className="reports-header">
          <div>
            <h1 className="reports-title">Invoice Analytics</h1>
            <p className="reports-subtitle">Revenue insights across clients and time periods</p>
          </div>
          <div className="controls">
            {loading && <span className="badge-loading">⟳ Loading…</span>}
            <div className="select-wrap">
              <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)}>
                <option value="">All Clients</option>
                {customers.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="pill-group">
              {(["monthly", "quarterly", "yearly"] as const).map((p) => (
                <button key={p} className={`pill${period === p ? " active" : ""}`} onClick={() => setPeriod(p)}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
 
        {/* KPI Cards */}
        <div className="kpi-grid">
          <div className="kpi-card blue">
            <span className="kpi-icon">💰</span>
            <div className="kpi-value">{fmt(totalRevenue)}</div>
            <div className="kpi-label">Total Revenue</div>
          </div>
          <div className="kpi-card teal">
            <span className="kpi-icon">🧾</span>
            <div className="kpi-value">{filtered.length}</div>
            <div className="kpi-label">Total Invoices</div>
          </div>
          <div className="kpi-card green">
            <span className="kpi-icon">👥</span>
            <div className="kpi-value">{uniqueClients}</div>
            <div className="kpi-label">Active Clients</div>
          </div>
          <div className="kpi-card amber">
            <span className="kpi-icon">📊</span>
            <div className="kpi-value">{fmt(avgInvoice)}</div>
            <div className="kpi-label">Avg Invoice Value</div>
          </div>
          <div className="kpi-card blue" style={{ gridColumn: "span 1" }}>
            <span className="kpi-icon">🏆</span>
            <div className="kpi-value" style={{ fontSize: "1.1rem", wordBreak: "break-word" }}>{topClientEntry[0]}</div>
            <div className="kpi-label">Top Client · {fmt(topClientEntry[1])}</div>
          </div>
        </div>
 
        {/* Main charts row */}
        <div className="chart-grid">
          <div className="chart-card">
            <div className="chart-title">
              <span className="chart-title-dot" style={{ background: "#6366F1" }} />
              Revenue Over Time — {period.charAt(0).toUpperCase() + period.slice(1)}
            </div>
            <Line data={lineData} options={baseOptions() as any} />
          </div>
          <div className="chart-card">
            <div className="chart-title">
              <span className="chart-title-dot" style={{ background: "#2563EB" }} />
              Revenue by Client
            </div>
            <Doughnut data={donutData} options={doughnutOptions} />
          </div>
        </div>
 
        {/* Second row */}
        <div className="chart-grid-bottom">
          <div className="chart-card">
            <div className="chart-title">
              <span className="chart-title-dot" style={{ background: "#10B981" }} />
              Top Clients by Revenue
            </div>
            <Bar data={clientBarData} options={{
              ...(baseOptions() as any),
              indexAxis: "y" as const,
              scales: {
                x: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { color: "#94A3B8", font: { size: 10 }, callback: (v: any) => `$${Number(v).toLocaleString()}` } },
                y: { grid: { display: false }, ticks: { color: "#64748B", font: { size: 11 } } },
              },
            }} />
          </div>
          <div className="chart-card">
            <div className="chart-title">
              <span className="chart-title-dot" style={{ background: "#F59E0B" }} />
              {period.charAt(0).toUpperCase() + period.slice(1)} Revenue — Bar View
            </div>
            <Bar data={{
              labels: timeSeries.map((d) => d[0]),
              datasets: [{
                label: "Revenue",
                data: timeSeries.map((d) => d[1]),
                backgroundColor: "rgba(37,99,235,0.7)",
                borderRadius: 6,
                hoverBackgroundColor: "#2563EB",
              }],
            }} options={baseOptions() as any} />
          </div>
        </div>
 
        {/* Table */}
        <div className="table-card">
          <div className="table-header">
            <span className="table-title">Invoice Records</span>
            <span className="table-count">{filtered.length} invoices</span>
          </div>
          {filtered.length === 0 ? (
            <div className="table-empty">No invoices found.</div>
          ) : (
            <table className="inv-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Customer</th>
                  <th>Start Date</th>
                  <th>Identifier</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr key={inv.InvoiceId}>
                    <td className="inv-id">#{inv.InvoiceId}</td>
                    <td className="inv-customer">{inv.CustomerName}</td>
                    <td style={{ color: "#94A3B8", fontSize: "0.85rem" }}>{new Date(inv.StartDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</td>
                    <td className="inv-identifier">{inv.InvoiceIdentifier}</td>
                    <td className="inv-amount">${Number(inv.TotalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}