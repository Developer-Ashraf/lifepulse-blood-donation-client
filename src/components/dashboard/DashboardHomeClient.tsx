"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { DonationRequest, DonationStatus, DashboardStats } from "@/types";
import DonationRequestsTable from "./DonationRequestsTable";
import { toast } from "sonner";
import {
  Users,
  HandCoins,
  Droplet,
  ArrowRight,
  PlusCircle,
  Loader2,
  BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface Props {
  userName: string;
  role: string;
}

export default function DashboardHomeClient({ userName, role }: Props) {
  const [recentRequests, setRecentRequests] = useState<DonationRequest[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartPeriod, setChartPeriod] = useState<"daily" | "weekly" | "monthly">(
    "daily"
  );
  const [loading, setLoading] = useState(true);

  const isAdminOrVolunteer = role === "admin" || role === "volunteer";

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (isAdminOrVolunteer) {
        const res = await apiFetch("/api/stats/dashboard");
        const data = await res.json();
        if (res.ok && data.stats) {
          setStats(data.stats);
        }
      } else {
        const res = await apiFetch("/api/donation-requests/my?limit=3&page=1");
        const data = await res.json();
        if (res.ok) {
          setRecentRequests(data.requests || []);
        }
      }
    } catch {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [isAdminOrVolunteer]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (id: string, status: DonationStatus) => {
    const res = await apiFetch(`/api/donation-requests/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.message || "Failed to update status");
      return;
    }
    toast.success(`Donation marked as ${status}`);
    loadData();
  };

  const handleDelete = async (id: string) => {
    const res = await apiFetch(`/api/donation-requests/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.message || "Failed to delete request");
      return;
    }
    toast.success("Donation request deleted");
    loadData();
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section (All Roles) */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-red-950 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-block rounded-full bg-red-600/25 border border-red-500/30 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-red-300">
            {role} Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome back, {userName}!
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            {isAdminOrVolunteer
              ? "Monitor real-time blood donation requests, donor registrations, and community funding metrics."
              : "Manage your blood donation requests, track donor responses, and help save lives."}
          </p>
        </div>

        <Link
          href="/dashboard/create-donation-request"
          className="btn-primary shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          New Blood Request
        </Link>
      </div>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      ) : isAdminOrVolunteer && stats ? (
        <>
          {/* 3 Featured Statistics Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="card-surface p-6 flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Users className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Total Users (Donors)
                </p>
                <p className="text-3xl font-extrabold text-slate-900 mt-0.5">
                  {stats.totalUsers}
                </p>
              </div>
            </div>

            <div className="card-surface p-6 flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <HandCoins className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Total Funding
                </p>
                <p className="text-3xl font-extrabold text-slate-900 mt-0.5">
                  ${stats.totalFunding.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="card-surface p-6 flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Droplet className="h-7 w-7 fill-current" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Total Blood Requests
                </p>
                <p className="text-3xl font-extrabold text-slate-900 mt-0.5">
                  {stats.totalDonationRequests}
                </p>
              </div>
            </div>
          </div>

          {/* Daily / Weekly / Monthly Chart (Optional Bonus) */}
          <div className="card-surface p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Blood Donation Requests Overview
                  </h2>
                  <p className="text-xs text-slate-500">
                    Track donation request trends across daily, weekly, and
                    monthly windows
                  </p>
                </div>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                {(["daily", "weekly", "monthly"] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setChartPeriod(period)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition-all ${
                      chartPeriod === period
                        ? "bg-white text-red-600 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.charts[chartPeriod]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#64748b", fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="requests"
                    name="Donation Requests"
                    fill="#dc2626"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : (
        /* Donor Home: Maximum 3 recent donation requests — Hidden completely if 0 */
        recentRequests.length > 0 && (
          <div className="card-surface overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Recent Blood Donation Requests
                </h2>
                <p className="text-xs text-slate-500">
                  Showing your 3 most recent blood requests
                </p>
              </div>
            </div>

            <DonationRequestsTable
              requests={recentRequests}
              mode="donor"
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />

            <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 flex justify-center">
              <Link
                href="/dashboard/my-donation-requests"
                className="btn-primary"
              >
                View My All Requests
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )
      )}
    </div>
  );
}
