"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { DonationRequest } from "@/types";
import { formatDate, getStatusBadgeStyle } from "@/lib/utils";
import { toast } from "sonner";
import {
  ArrowLeft,
  Droplet,
  MapPin,
  Hospital,
  Calendar,
  Clock,
  User,
  Mail,
  MessageSquare,
  HeartHandshake,
  Loader2,
  X,
  CheckCircle2,
} from "lucide-react";

interface Props {
  requestId: string;
  user: {
    name: string;
    email: string;
    role: string;
    status: string;
  };
}

export default function DonationDetailsClient({ requestId, user }: Props) {
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/donation-requests/${requestId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not load request");
      setRequest(data.request);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load donation request");
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleConfirmDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfirming(true);
    try {
      const res = await apiFetch(`/api/donation-requests/${requestId}/donate`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to confirm donation");

      setRequest(data.request);
      setModalOpen(false);
      toast.success(
        data.message || "Donation confirmed! Status updated to in-progress."
      );
    } catch (err: any) {
      toast.error(err?.message || "Could not confirm donation");
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">
          Donation Request Not Found
        </h1>
        <Link href="/donation-requests" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Back to Pending Requests
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/donation-requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Donation Requests
      </Link>

      <div className="card-surface overflow-hidden">
        {/* Top Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-900 px-6 py-6 text-white sm:px-8">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-bold uppercase tracking-wider ${getStatusBadgeStyle(
                  request.status
                )}`}
              >
                {request.status}
              </span>
              <span className="text-xs text-slate-400">
                Posted {formatDate(request.createdAt)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Blood Needed for {request.recipientName}
            </h1>
          </div>

          <div className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/30">
            <Droplet className="h-4 w-4 fill-current mb-0.5" />
            <span className="text-lg font-extrabold leading-none">
              {request.bloodGroup}
            </span>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-6 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Hospital className="h-3.5 w-3.5 text-red-500" />
                Hospital Name
              </p>
              <p className="text-sm font-bold text-slate-900">
                {request.hospitalName}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-red-500" />
                Recipient Location
              </p>
              <p className="text-sm font-bold text-slate-900">
                {request.recipientUpazila}, {request.recipientDistrict}
              </p>
              <p className="text-xs text-slate-500">{request.fullAddress}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-red-500" />
                Donation Date & Time
              </p>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>{formatDate(request.donationDate)}</span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {request.donationTime}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-red-500" />
                Requested By
              </p>
              <p className="text-sm font-bold text-slate-900">
                {request.requesterName}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {request.requesterEmail}
              </p>
            </div>
          </div>

          {/* Request Message */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <MessageSquare className="h-4 w-4 text-red-500" />
              Request Message
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {request.requestMessage}
            </p>
          </div>

          {/* Donor Info (if inprogress/done) */}
          {request.donorName && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  Assigned Donor
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {request.donorName} ({request.donorEmail})
                </p>
              </div>
              <CheckCircle2 className="h-6 w-6 text-blue-600 shrink-0" />
            </div>
          )}

          {/* Donate Action */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              {request.status === "pending"
                ? "Ready to help? Confirm your donation to coordinate with the requester."
                : `This donation request is currently marked as "${request.status}".`}
            </p>
            {request.status === "pending" && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="btn-primary px-7 py-3 text-sm"
              >
                <HeartHandshake className="h-4 w-4" />
                Donate Blood
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                Confirm Blood Donation
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600">
              By confirming, this request will change from{" "}
              <span className="font-bold text-amber-700">pending</span> to{" "}
              <span className="font-bold text-blue-700">inprogress</span> with
              your donor details attached.
            </p>

            <form onSubmit={handleConfirmDonation} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Donor Name (Read Only)
                </label>
                <input
                  type="text"
                  readOnly
                  value={user.name}
                  className="input-field bg-slate-100 text-slate-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Donor Email (Read Only)
                </label>
                <input
                  type="email"
                  readOnly
                  value={user.email}
                  className="input-field bg-slate-100 text-slate-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={confirming}
                  className="btn-primary"
                >
                  {confirming ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    "Confirm Donation"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
