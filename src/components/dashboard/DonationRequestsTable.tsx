"use client";

import { useState } from "react";
import Link from "next/link";
import { DonationRequest, DonationStatus } from "@/types";
import { formatDate, getStatusBadgeStyle } from "@/lib/utils";
import {
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  Eye,
  AlertTriangle,
  Loader2,
} from "lucide-react";

interface TableProps {
  requests: DonationRequest[];
  mode: "donor" | "admin" | "volunteer";
  onStatusChange: (id: string, status: DonationStatus) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export default function DonationRequestsTable({
  requests,
  mode,
  onStatusChange,
  onDelete,
}: TableProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(null);

  const handleStatus = async (id: string, status: DonationStatus) => {
    setBusyId(id);
    try {
      await onStatusChange(id, status);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDelete) return;
    setBusyId(deleteTarget._id);
    try {
      await onDelete(deleteTarget._id);
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Recipient Name</th>
              <th className="px-5 py-3.5">Location</th>
              <th className="px-5 py-3.5">Date & Time</th>
              <th className="px-5 py-3.5">Blood</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Donor Info</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((req) => {
              const isBusy = busyId === req._id;
              return (
                <tr
                  key={req._id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="px-5 py-4 font-bold text-slate-900">
                    {req.recipientName}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {req.recipientDistrict}, {req.recipientUpazila}
                  </td>
                  <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                    <div className="font-medium text-slate-800">
                      {formatDate(req.donationDate)}
                    </div>
                    <div className="text-xs text-slate-500">
                      {req.donationTime}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex h-8 w-10 items-center justify-center rounded-lg bg-red-50 text-xs font-extrabold text-red-700 border border-red-200">
                      {req.bloodGroup}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {mode === "volunteer" ? (
                      <select
                        disabled={isBusy}
                        value={req.status}
                        onChange={(e) =>
                          handleStatus(
                            req._id,
                            e.target.value as DonationStatus
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold capitalize text-slate-800 focus:border-red-500 focus:outline-none"
                      >
                        <option value="pending">pending</option>
                        <option value="inprogress">inprogress</option>
                        <option value="done">done</option>
                        <option value="canceled">canceled</option>
                      </select>
                    ) : (
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${getStatusBadgeStyle(
                          req.status
                        )}`}
                      >
                        {req.status}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600">
                    {req.status === "inprogress" && req.donorName ? (
                      <div>
                        <p className="font-bold text-slate-800">
                          {req.donorName}
                        </p>
                        <p className="text-slate-500">{req.donorEmail}</p>
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      {/* Done & Cancel ONLY when status === inprogress (for donor & admin) */}
                      {mode !== "volunteer" && req.status === "inprogress" && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleStatus(req._id, "done")}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            title="Mark as Done"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Done
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleStatus(req._id, "canceled")}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                            title="Mark as Canceled"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </>
                      )}

                      {/* View Details */}
                      <Link
                        href={`/donation-requests/${req._id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>

                      {/* Edit & Delete — Restricted from Volunteers */}
                      {mode !== "volunteer" && (
                        <>
                          <Link
                            href={`/dashboard/edit-donation-request/${req._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            title="Edit Request"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Link>

                          {onDelete && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(req)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                              title="Delete Request"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Delete Donation Request?
                </h3>
                <p className="text-xs text-slate-500">
                  This action cannot be undone.
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently delete the blood request for{" "}
              <span className="font-bold text-slate-900">
                {deleteTarget.recipientName}
              </span>
              ?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn-secondary py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget._id}
                onClick={handleConfirmDelete}
                className="btn-primary py-2"
              >
                {busyId === deleteTarget._id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Yes, Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
