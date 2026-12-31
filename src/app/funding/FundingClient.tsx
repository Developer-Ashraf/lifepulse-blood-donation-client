"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { FundingRecord } from "@/types";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import {
  HandCoins,
  Heart,
  Loader2,
  X,
  ChevronLeft,
  ChevronRight,
  CreditCard,
} from "lucide-react";

function FundingContent({ userName }: { userName: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [fundings, setFundings] = useState<FundingRecord[]>([]);
  const [totalFunding, setTotalFunding] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("25");
  const [submitting, setSubmitting] = useState(false);

  const fetchFundings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/fundings?page=${page}&limit=10`);
      const data = await res.json();
      if (res.ok) {
        setFundings(data.fundings || []);
        setTotalFunding(data.totalFunding || 0);
        setTotalPages(data.pagination?.totalPages || 1);
      }
    } catch {
      toast.error("Failed to load funding records");
    } finally {
      setLoading(false);
    }
  }, [page]);

  // Handle redirect return from Stripe or SSLCommerz
  useEffect(() => {
    const status = searchParams.get("status");
    const sessionId = searchParams.get("session_id");
    const tranId = searchParams.get("tran_id");

    if (status === "success" && sessionId) {
      apiFetch("/api/fundings/verify-stripe", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.success) {
            toast.success(data.message || "Funding recorded successfully!");
          } else {
            toast.error(data.message || "Could not verify payment");
          }
          router.replace("/funding");
          fetchFundings();
        })
        .catch(() => {
          router.replace("/funding");
        });
    } else if (status === "success" && tranId) {
      toast.success("Thank you! Your SSLCommerz funding was successful.");
      router.replace("/funding");
      fetchFundings();
    } else if (status === "canceled") {
      toast.info("Funding payment was canceled.");
      router.replace("/funding");
    } else if (status === "failed") {
      toast.error("Funding payment failed. Please try again.");
      router.replace("/funding");
    }
  }, [searchParams, router, fetchFundings]);

  useEffect(() => {
    fetchFundings();
  }, [fetchFundings]);

  const handleGiveFund = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric < 1) {
      toast.error("Please enter a valid amount (minimum 1).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/fundings/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({ amount: numeric }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to start payment");

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast.error(err?.message || "Payment gateway initialization failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-600">
            <HandCoins className="h-3.5 w-3.5" />
            Community Support
          </span>
          <h1 className="section-heading">Organization Funding</h1>
          <p className="text-sm text-slate-600">
            Transparent record of community contributions supporting emergency
            blood drives and logistics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Total Raised
            </p>
            <p className="text-xl font-extrabold text-emerald-800">
              ${totalFunding.toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-primary px-6 py-3"
          >
            <Heart className="h-4 w-4 fill-current" />
            Give Fund
          </button>
        </div>
      </div>

      {/* Tabular Funding History */}
      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-red-600" />
          </div>
        ) : fundings.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <HandCoins className="h-10 w-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              No Funding Contributions Yet
            </h3>
            <p className="text-sm text-slate-500">
              Be the first to support LifePulse blood donation initiatives!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Contributor Name</th>
                  <th className="px-6 py-4">Fund Amount</th>
                  <th className="px-6 py-4">Funding Date</th>
                  <th className="px-6 py-4">Gateway</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fundings.map((f) => (
                  <tr
                    key={f._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{f.userName}</p>
                      <p className="text-xs text-slate-500">{f.userEmail}</p>
                    </td>
                    <td className="px-6 py-4 font-extrabold text-emerald-700">
                      {f.currency === "BDT" ? "৳" : "$"}
                      {Number(f.amount).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(f.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-700">
                        {f.paymentMethod || "stripe"}
                      </span>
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

      {/* Give Fund Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                Support LifePulse Organization
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600">
              Hello <span className="font-bold text-slate-900">{userName}</span>,
              enter the amount you&apos;d like to contribute to support blood
              donation camps and emergency logistics.
            </p>

            <form onSubmit={handleGiveFund} className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {["10", "25", "50", "100"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`rounded-xl border py-2 text-xs font-bold transition-colors ${
                      amount === preset
                        ? "border-red-600 bg-red-50 text-red-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Contribution Amount *
                </label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field"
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
                  disabled={submitting}
                  className="btn-primary"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Redirecting...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Proceed to Payment
                    </>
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

export default function FundingClient({ userName }: { userName: string }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      }
    >
      <FundingContent userName={userName} />
    </Suspense>
  );
}
