"use client";

import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { AppUser } from "@/types";
import { getStatusBadgeStyle } from "@/lib/utils";
import { toast } from "sonner";
import {
  MoreVertical,
  ShieldBan,
  ShieldCheck,
  UserCheck,
  Crown,
  Filter,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function AllUsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (statusFilter) params.set("status", statusFilter);

      const res = await apiFetch(`/api/users?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Admin access required");

      setUsers(data.users || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusUpdate = async (id: string, status: "active" | "blocked") => {
    setBusyId(id);
    setOpenMenuId(null);
    try {
      const res = await apiFetch(`/api/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status");
      toast.success(data.message);
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.message || "Could not update user status");
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleUpdate = async (
    id: string,
    role: "donor" | "volunteer" | "admin"
  ) => {
    setBusyId(id);
    setOpenMenuId(null);
    try {
      const res = await apiFetch(`/api/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update role");
      toast.success(data.message);
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.message || "Could not update user role");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            All Users Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Block/unblock accounts and promote donors to Volunteer or Admin.
          </p>
        </div>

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
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      <div className="card-surface overflow-visible">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-red-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-red-50 flex items-center justify-center text-xs font-bold text-red-700">
                          {u.image ? (
                            <img
                              src={u.image}
                              alt={u.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            u.name?.[0]?.toUpperCase()
                          )}
                        </div>
                        <span className="font-bold text-slate-900">
                          {u.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{u.email}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${getStatusBadgeStyle(
                          u.status
                        )}`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right relative">
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() =>
                          setOpenMenuId(openMenuId === u.id ? null : u.id)
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        aria-label="User actions"
                      >
                        {busyId === u.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <MoreVertical className="h-4 w-4" />
                        )}
                      </button>

                      {openMenuId === u.id && (
                        <>
                          <div
                            className="fixed inset-0 z-30"
                            onClick={() => setOpenMenuId(null)}
                          />
                          <div className="absolute right-5 top-14 z-40 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl text-left">
                            {u.status === "active" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusUpdate(u.id, "blocked")
                                }
                                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                <ShieldBan className="h-4 w-4" />
                                Block User
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusUpdate(u.id, "active")
                                }
                                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                              >
                                <ShieldCheck className="h-4 w-4" />
                                Unblock User
                              </button>
                            )}

                            {u.role === "donor" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRoleUpdate(u.id, "volunteer")
                                }
                                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <UserCheck className="h-4 w-4 text-blue-600" />
                                Make Volunteer
                              </button>
                            )}

                            {u.role !== "admin" && (
                              <button
                                type="button"
                                onClick={() => handleRoleUpdate(u.id, "admin")}
                                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <Crown className="h-4 w-4 text-amber-600" />
                                Make Admin
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
