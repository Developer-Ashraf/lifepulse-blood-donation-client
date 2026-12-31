"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getApiUrl } from "@/lib/api";
import { DonationRequest, BLOOD_GROUPS } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  Droplet,
  MapPin,
  Calendar,
  Clock,
  Eye,
  Filter,
  Loader2,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function PublicDonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [bloodGroup, setBloodGroup] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "9",
      });
      if (bloodGroup) params.set("bloodGroup", bloodGroup);

      const res = await fetch(
        `${getApiUrl()}/api/donation-requests/pending?${params.toString()}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      setRequests(data.requests || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [bloodGroup, page]);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between mb-10">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-600">
            <HeartPulse className="h-3.5 w-3.5" />
            Live Urgent Requests
          </span>
          <h1 className="section-heading">Blood Donation Requests</h1>
          <p className="section-subtitle">
            All active pending blood requests awaiting a volunteer donor. Click
            View to see hospital details and confirm donation.
          </p>
        </div>

        {/* Blood Group Filter */}
        <div className="flex items-center gap-2.5">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={bloodGroup}
            onChange={(e) => {
              setBloodGroup(e.target.value);
              setPage(1);
            }}
            className="input-field w-44"
          >
            <option value="">All Blood Groups</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      ) : requests.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Droplet className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            No Pending Requests Found
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            There are currently no pending blood donation requests matching your
            filter.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {requests.map((req) => (
              <div
                key={req._id}
                className="card-surface flex h-full flex-col p-6 hover:border-red-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Recipient
                    </p>
                    <h2 className="text-lg font-bold text-slate-900 mt-0.5 line-clamp-1">
                      {req.recipientName}
                    </h2>
                  </div>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-sm font-extrabold text-white shadow-sm shadow-red-600/20">
                    {req.bloodGroup}
                  </span>
                </div>

                <div className="space-y-2.5 text-sm text-slate-600 flex-1 mb-6">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red-500 shrink-0" />
                    <span className="truncate">
                      {req.recipientUpazila}, {req.recipientDistrict}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{formatDate(req.donationDate)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{req.donationTime}</span>
                  </div>
                </div>

                <Link
                  href={`/donation-requests/${req._id}`}
                  className="btn-primary w-full"
                >
                  <Eye className="h-4 w-4" />
                  View Details
                </Link>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-secondary px-3 py-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <span className="text-sm font-semibold text-slate-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3 py-2"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
