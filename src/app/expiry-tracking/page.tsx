"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  AlertTriangle,
  Clock,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Search,
} from "lucide-react";
import Header from "@/components/Header";
import StatusBadge from "@/components/StatusBadge";
import SortableHeader from "@/components/SortableHeader";
import { apiFetch, formatDateUK } from "@/lib/api";
import { SortConfig, getNextSortConfig, sortRows } from "@/lib/sort";
import { CardSkeleton, TableLoader } from "@/components/Loaders";
import { ExpiryAlertItem } from "@/types";

export default function ExpiryTrackingPage() {
  const [alerts, setAlerts] = useState<ExpiryAlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [councilFilter, setCouncilFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.append("filter_type", statusFilter);

      const res = await apiFetch<ExpiryAlertItem[]>(`/dashboard/expiries?${params.toString()}`);
      setAlerts(res);
    } catch (err) {
      console.error("Failed to load expiry alerts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, [statusFilter]);

  const filteredAlerts = alerts.filter((item) => {
    if (councilFilter !== "ALL") {
      const c = (item.council_affiliation || "NONE").toUpperCase();
      if (c !== councilFilter) return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.driver_name.toLowerCase().includes(q) ||
      (item.driver_callsign || "").toLowerCase().includes(q) ||
      item.field_name.toLowerCase().includes(q)
    );
  });

  const sortedAlerts = sortRows(filteredAlerts, sortConfig, (item, key) => {
    switch (key) {
      case "driver_callsign":
        return item.driver_callsign;
      case "driver_name":
        return item.driver_name;
      case "council_affiliation":
        return item.council_affiliation || "NONE";
      case "field_name":
        return item.field_name;
      case "date":
        return item.date;
      case "status":
        return item.status;
      default:
        return null;
    }
  });

  const expiredCount = alerts.filter((a) => a.status === "EXPIRED").length;
  const expiringSoonCount = alerts.filter((a) => a.status === "EXPIRING_SOON").length;
  const missingCount = alerts.filter((a) => a.status === "MISSING").length;

  return (
    <div className="space-y-6">
      <Header
        title="Centralized Expiry Tracking & Alerts"
        subtitle="Monitor and manage all required expiry dates, renewals, and missing fields across the driver roster."
      />

      {/* Summary KPI Cards */}
      {loading && alerts.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div
            onClick={() => setStatusFilter("EXPIRED")}
            className={`p-5 rounded-2xl border cursor-pointer transition ${
              statusFilter === "EXPIRED"
                ? "ring-2 ring-rose-500 bg-rose-50/80 border-rose-300"
                : "bg-white border-slate-200 hover:border-rose-300 shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">
                Expired Required Dates
              </span>
              <AlertTriangle className="w-5 h-5 text-rose-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-rose-600">
              {expiredCount}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Requires immediate renewal (RED)</p>
          </div>

          <div
            onClick={() => setStatusFilter("EXPIRING_SOON")}
            className={`p-5 rounded-2xl border cursor-pointer transition ${
              statusFilter === "EXPIRING_SOON"
                ? "ring-2 ring-amber-500 bg-amber-50/80 border-amber-300"
                : "bg-white border-slate-200 hover:border-amber-300 shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                Expiring Soon (&le;30 Days)
              </span>
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-amber-600">
              {expiringSoonCount}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Action window active (YELLOW)</p>
          </div>

          <div
            onClick={() => setStatusFilter("MISSING")}
            className={`p-5 rounded-2xl border cursor-pointer transition ${
              statusFilter === "MISSING"
                ? "ring-2 ring-rose-500 bg-rose-50/80 border-rose-300"
                : "bg-white border-slate-200 hover:border-rose-300 shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">
                Missing Required Dates
              </span>
              <AlertCircle className="w-5 h-5 text-rose-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-rose-600">
              {missingCount}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Not yet entered by staff (RED)</p>
          </div>
        </div>
      )}

      {/* Control Bar: Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search driver or field..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
            />
          </div>

          <select
            value={councilFilter}
            onChange={(e) => setCouncilFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <option value="ALL">Council: All</option>
            <option value="DCC">DCC</option>
            <option value="SCC">SCC</option>
            <option value="BOTH">DCC &amp; SCC</option>
            <option value="NONE">None</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <option value="ALL">All Urgencies</option>
            <option value="EXPIRED">Expired Only (Red)</option>
            <option value="EXPIRING_SOON">Expiring Soon (Yellow)</option>
            <option value="MISSING">Missing Required (Red)</option>
          </select>
        </div>

        <button
          onClick={loadAlerts}
          className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 cursor-pointer"
          title="Refresh"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Expiry Tracking Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <SortableHeader label="Driver ID" sortKey="driver_callsign" sortConfig={sortConfig} onSort={(k) => setSortConfig(getNextSortConfig(sortConfig, k))} />
                <SortableHeader label="Name" sortKey="driver_name" sortConfig={sortConfig} onSort={(k) => setSortConfig(getNextSortConfig(sortConfig, k))} />
                <SortableHeader label="Council" sortKey="council_affiliation" sortConfig={sortConfig} onSort={(k) => setSortConfig(getNextSortConfig(sortConfig, k))} />
                <SortableHeader label="Field / Certification" sortKey="field_name" sortConfig={sortConfig} onSort={(k) => setSortConfig(getNextSortConfig(sortConfig, k))} />
                <SortableHeader label="Recorded Date" sortKey="date" sortConfig={sortConfig} onSort={(k) => setSortConfig(getNextSortConfig(sortConfig, k))} />
                <SortableHeader label="Urgency Status" sortKey="status" sortConfig={sortConfig} onSort={(k) => setSortConfig(getNextSortConfig(sortConfig, k))} />
                <th className="py-3.5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading && alerts.length === 0 ? (
                <TableLoader colSpan={7} rows={4} message="Scanning fleet rosters for expiry deadlines..." />
              ) : sortedAlerts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    No expiry records match current filters.
                  </td>
                </tr>
              ) : (
                sortedAlerts.map((item, idx) => {
                  const council = (item.council_affiliation || "NONE").toUpperCase();
                  return (
                  <tr key={`${item.driver_id}-${item.field_key}-${idx}`} className="hover:bg-slate-50/50 transition">
                    <td className="py-3.5 px-6 font-mono text-xs font-bold text-slate-800 whitespace-nowrap">
                      {item.driver_callsign ? (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800">
                          {item.driver_callsign}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic font-sans font-normal">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-slate-900 whitespace-nowrap">
                      <Link href={`/drivers/${item.driver_id}`} className="hover:text-indigo-600 transition">
                        {item.driver_name}
                      </Link>
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      {council === "DCC" && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                          DCC
                        </span>
                      )}
                      {council === "SCC" && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-violet-50 text-violet-700 border border-violet-200">
                          SCC
                        </span>
                      )}
                      {council === "BOTH" && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          DCC &amp; SCC
                        </span>
                      )}
                      {council === "NONE" && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                          None
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 font-medium">
                      {item.field_name}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-xs">
                      {item.date ? formatDateUK(item.date) : <span className="text-rose-500 font-bold">Missing</span>}
                    </td>
                    <td className="py-3.5 px-6">
                      <StatusBadge status={item.status} label={item.label} size="sm" />
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <Link
                        href={`/drivers/${item.driver_id}`}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        <span>Update Tab A</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
