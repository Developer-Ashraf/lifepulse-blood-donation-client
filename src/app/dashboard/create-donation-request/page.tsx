"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import { BLOOD_GROUPS, AppUser } from "@/types";
import { toast } from "sonner";
import { PlusCircle, Loader2, ShieldAlert } from "lucide-react";

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("");
  const [recipientUpazila, setRecipientUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  const upazilas = useMemo(
    () => getUpazilasByDistrictName(recipientDistrict),
    [recipientDistrict]
  );

  useEffect(() => {
    apiFetch("/api/users/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .finally(() => setLoadingUser(false));
  }, []);

  const isBlocked = user?.status === "blocked";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked) {
      toast.error("Blocked users cannot create blood donation requests.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/donation-requests", {
        method: "POST",
        body: JSON.stringify({
          recipientName,
          recipientDistrict,
          recipientUpazila,
          hospitalName,
          fullAddress,
          bloodGroup,
          donationDate,
          donationTime,
          requestMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create request");

      toast.success("Blood donation request created successfully!");
      router.push("/dashboard/my-donation-requests");
    } catch (err: any) {
      toast.error(err?.message || "Failed to create donation request");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingUser) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Create Donation Request
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Provide accurate recipient and hospital details so nearby donors can
          respond immediately.
        </p>
      </div>

      {isBlocked && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 flex items-start gap-3 text-red-800">
          <ShieldAlert className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-extrabold">Account Blocked</h3>
            <p className="text-xs text-red-700 mt-0.5">
              Your account is currently blocked by an administrator. Only active
              users are permitted to create new blood donation requests.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="card-surface p-6 sm:p-8 space-y-5"
      >
        {/* Requester Info (Read Only) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Requester Name (Read Only)
            </label>
            <input
              type="text"
              readOnly
              disabled
              value={user?.name || ""}
              className="input-field bg-slate-100 text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Requester Email (Read Only)
            </label>
            <input
              type="email"
              readOnly
              disabled
              value={user?.email || ""}
              className="input-field bg-slate-100 text-slate-500"
            />
          </div>
        </div>

        {/* Recipient & Blood Group */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Recipient Name *
            </label>
            <input
              type="text"
              required
              disabled={isBlocked}
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Patient full name"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Blood Group *
            </label>
            <select
              required
              disabled={isBlocked}
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="input-field"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Recipient District & Upazila */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Recipient District *
            </label>
            <select
              required
              disabled={isBlocked}
              value={recipientDistrict}
              onChange={(e) => {
                setRecipientDistrict(e.target.value);
                setRecipientUpazila("");
              }}
              className="input-field"
            >
              <option value="">Select District</option>
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Recipient Upazila *
            </label>
            <select
              required
              disabled={isBlocked || !recipientDistrict}
              value={recipientUpazila}
              onChange={(e) => setRecipientUpazila(e.target.value)}
              className="input-field"
            >
              <option value="">
                {recipientDistrict ? "Select Upazila" : "Choose District First"}
              </option>
              {upazilas.map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Hospital Name & Full Address */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Hospital Name *
            </label>
            <input
              type="text"
              required
              disabled={isBlocked}
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              placeholder="e.g. Dhaka Medical College Hospital"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Full Address Line *
            </label>
            <input
              type="text"
              required
              disabled={isBlocked}
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="e.g. Zahir Raihan Rd, Dhaka"
              className="input-field"
            />
          </div>
        </div>

        {/* Donation Date & Time */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Donation Date *
            </label>
            <input
              type="date"
              required
              disabled={isBlocked}
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Donation Time *
            </label>
            <input
              type="time"
              required
              disabled={isBlocked}
              value={donationTime}
              onChange={(e) => setDonationTime(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Request Message */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Request Message *
          </label>
          <textarea
            rows={4}
            required
            disabled={isBlocked}
            value={requestMessage}
            onChange={(e) => setRequestMessage(e.target.value)}
            placeholder="Explain why blood is urgently needed (e.g., surgery, thalassemia, emergency ward)..."
            className="input-field resize-none"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isBlocked || submitting}
            className="btn-primary px-7 py-3"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Request...
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" />
                Request Blood
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
