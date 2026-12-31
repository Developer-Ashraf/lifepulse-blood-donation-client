"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { DonationRequest, DonationStatus } from "@/types";
import DonationRequestsTable from "@/components/dashboard/DonationRequestsTable";
import { toast } from "sonner";
import {
  PlusCircle,
  Filter,
  Loader2,
  Droplet,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function MyDonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchMyRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "8",
      });
      if (statusFilter) params.set("status", statusFilter);

      const res = await apiFetch(
        `/api/donation-requests/my?${params.toString()}`
      );
      const data = await res.json();
      if (res.ok) {
        setRequests(data.requests || []);
        setTotalPages(data.pagination?.totalPages || 1);
      }
    } catch {
      toast.error("Failed to fetch your donation requests");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchMyRequests();
  }, [fetchMyRequests]);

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
    fetchMyRequests();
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
    fetchMyRequests();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            My Donation Requests
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View, filter, edit, or update status for all blood requests you have
            created.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="input-field w-40"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Done</option>
              <option value="canceled">Canceled</option>
            </select>
          </div>

          <Link href="/dashboard/create-donation-request" className="btn-primary">
            <PlusCircle className="h-4 w-4" />
            Create Request
          </Link>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-red-600" />
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Droplet className="h-10 w-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              No Donation Requests Found
            </h3>
            <p className="text-sm text-slate-500">
              You haven&apos;t created any blood donation requests matching this
              filter.
            </p>
          </div>
        ) : (
          <DonationRequestsTable
            requests={requests}
            mode="donor"
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <span className="text-xs font-semibold text-slate-500">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
