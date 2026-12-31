"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getApiUrl } from "@/lib/api";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import { BLOOD_GROUPS } from "@/types";
import { toast } from "sonner";
import {
  Search,
  Droplet,
  MapPin,
  Mail,
  Download,
  Loader2,
  Users,
} from "lucide-react";

interface DonorResult {
  id: string;
  name: string;
  email: string;
  image?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

function SearchDonorsContent() {
  const searchParams = useSearchParams();
  const initialBloodGroup = searchParams.get("bloodGroup") || "";

  const [bloodGroup, setBloodGroup] = useState(initialBloodGroup);
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [donors, setDonors] = useState<DonorResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const upazilas = useMemo(
    () => getUpazilasByDistrictName(district),
    [district]
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setHasSearched(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (district) params.set("district", district);
      if (upazila) params.set("upazila", upazila);

      const res = await fetch(
        `${getApiUrl()}/api/users/search-donors?${params.toString()}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Search failed");
      setDonors(data.donors || []);
    } catch (err: any) {
      toast.error(err?.message || "Failed to search donors");
      setDonors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (donors.length === 0) return;
    try {
      const jsPDFModule = await import("jspdf");
      const autoTableModule = await import("jspdf-autotable");
      const jsPDF = jsPDFModule.default;
      const autoTable = autoTableModule.default;

      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.setTextColor(220, 38, 38);
      doc.text("LifePulse — Blood Donor Search Results", 14, 18);

      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `Filters: Blood Group: ${bloodGroup || "Any"} | District: ${
          district || "Any"
        } | Upazila: ${upazila || "Any"}`,
        14,
        26
      );

      autoTable(doc, {
        startY: 32,
        head: [["#", "Donor Name", "Blood Group", "District", "Upazila", "Email"]],
        body: donors.map((d, idx) => [
          idx + 1,
          d.name,
          d.bloodGroup,
          d.district,
          d.upazila,
          d.email,
        ]),
        headStyles: { fillColor: [220, 38, 38] },
      });

      doc.save(`lifepulse-donors-${bloodGroup || "all"}.pdf`);
      toast.success("Donor list downloaded as PDF!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-600">
          <Search className="h-3.5 w-3.5" />
          Donor Directory
        </span>
        <h1 className="section-heading">Search Blood Donors</h1>
        <p className="section-subtitle mx-auto">
          Select blood group, district, and upazila to find active voluntary
          blood donors near your location.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSearch}
        className="card-surface p-6 sm:p-8 mb-10 shadow-md"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 items-end">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Blood Group
            </label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="input-field"
            >
              <option value="">Any Blood Group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              District
            </label>
            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setUpazila("");
              }}
              className="input-field"
            >
              <option value="">Any District</option>
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Upazila
            </label>
            <select
              disabled={!district}
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="input-field"
            >
              <option value="">
                {district ? "Any Upazila" : "Select District First"}
              </option>
              {upazilas.map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary h-[42px] w-full"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Search Donors
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results Section — Strictly empty until Search button is clicked */}
      {hasSearched && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">
              {loading
                ? "Searching donors..."
                : `Found ${donors.length} matching donor${
                    donors.length === 1 ? "" : "s"
                  }`}
            </h2>

            {donors.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="btn-secondary"
              >
                <Download className="h-4 w-4 text-red-600" />
                Download Results as PDF
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-red-600" />
            </div>
          ) : donors.length === 0 ? (
            <div className="card-surface p-12 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <Users className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                No Donors Matched Your Search
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Try broadening your upazila or district filter to discover more
                compatible donors nearby.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor) => (
                <div
                  key={donor.id}
                  className="card-surface flex h-full flex-col p-6 hover:border-red-200 hover:shadow-md"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-red-100 bg-red-50 flex items-center justify-center text-red-700 font-bold text-lg">
                      {donor.image ? (
                        <img
                          src={donor.image}
                          alt={donor.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        donor.name?.[0]?.toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-slate-900 truncate">
                        {donor.name}
                      </h3>
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                        <Droplet className="h-3 w-3 fill-current" />
                        {donor.bloodGroup}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-slate-600 flex-1 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-red-500 shrink-0" />
                      <span className="truncate">
                        {donor.upazila}, {donor.district}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="truncate">{donor.email}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchDonorsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      }
    >
      <SearchDonorsContent />
    </Suspense>
  );
}
