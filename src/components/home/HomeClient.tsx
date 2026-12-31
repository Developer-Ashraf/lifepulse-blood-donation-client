"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getApiUrl } from "@/lib/api";
import { toast } from "sonner";
import {
  Droplet,
  Search,
  HeartHandshake,
  ShieldCheck,
  Clock,
  MapPin,
  PhoneCall,
  Mail,
  Send,
  Users,
  Activity,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from "lucide-react";

const FEATURED_PILLARS = [
  {
    icon: MapPin,
    title: "All 64 Districts Covered",
    description:
      "Search verified blood donors down to the exact district and upazila so critical patients receive blood without delay.",
  },
  {
    icon: ShieldCheck,
    title: "Verified & Safe Process",
    description:
      "Role-based donor coordination, active status screening, and transparent request tracking from pending to completion.",
  },
  {
    icon: Clock,
    title: "Rapid Emergency Response",
    description:
      "Post an urgent blood donation request in under 60 seconds and connect directly with ready donors near your hospital.",
  },
];

const BLOOD_COMPATIBILITY = [
  { group: "O-", note: "Universal Red Cell Donor", canDonateTo: "All blood types" },
  { group: "O+", note: "Most Common Type", canDonateTo: "O+, A+, B+, AB+" },
  { group: "A+", note: "High Demand", canDonateTo: "A+, AB+" },
  { group: "B+", note: "Essential Match", canDonateTo: "B+, AB+" },
  { group: "AB+", note: "Universal Recipient", canDonateTo: "AB+ (Plasma to all)" },
  { group: "A-", note: "Rare Group", canDonateTo: "A+, A-, AB+, AB-" },
  { group: "B-", note: "Rare Group", canDonateTo: "B+, B-, AB+, AB-" },
  { group: "AB-", note: "Rarest Group", canDonateTo: "AB+, AB-" },
];

export default function HomeClient() {
  const [stats, setStats] = useState({
    totalDonors: 0,
    totalRequests: 0,
    completedDonations: 0,
  });
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${getApiUrl()}/api/stats/public`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send message");

      toast.success(data.message || "Message sent successfully!");
      setContactForm({ name: "", email: "", phone: "", message: "" });
    } catch (err: any) {
      toast.error(err.message || "Could not submit contact message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50">
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-red-50 via-white to-white" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-red-700">
                <Droplet className="h-3.5 w-3.5 fill-current" />
                Save a Life Today • Bangladesh Blood Network
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Donate Blood, Give the{" "}
                <span className="text-red-600">Gift of Life</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                LifePulse connects voluntary blood donors with hospitals and
                families in urgent need. Register in seconds, find compatible
                donors in your upazila, and help save lives when every minute
                counts.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link href="/register" className="btn-primary px-6 py-3.5 text-base">
                  <HeartHandshake className="h-5 w-5" />
                  Join as a Donor
                </Link>
                <Link href="/search" className="btn-secondary px-6 py-3.5 text-base">
                  <Search className="h-5 w-5 text-red-600" />
                  Search Donors
                </Link>
              </div>

              {/* Live Impact Strip */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 max-w-lg">
                <div>
                  <p className="text-2xl font-extrabold text-slate-900">
                    {stats.totalDonors > 0 ? `${stats.totalDonors}+` : "64"}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {stats.totalDonors > 0 ? "Registered Donors" : "Districts Active"}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-red-600">
                    {stats.totalRequests > 0 ? `${stats.totalRequests}+` : "24/7"}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {stats.totalRequests > 0 ? "Blood Requests" : "Emergency Access"}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-slate-900">
                    {stats.completedDonations > 0
                      ? `${stats.completedDonations}+`
                      : "100%"}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {stats.completedDonations > 0
                      ? "Lives Supported"
                      : "Voluntary & Free"}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right Visual Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/50 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-red-600">
                      Live Blood Compatibility
                    </p>
                    <h2 className="text-xl font-extrabold text-slate-900 mt-1">
                      Every Blood Group Matters
                    </h2>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                    <Activity className="h-6 w-6" />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2.5">
                  {BLOOD_COMPATIBILITY.map((b) => (
                    <Link
                      key={b.group}
                      href={`/search?bloodGroup=${encodeURIComponent(b.group)}`}
                      className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 py-3 transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    >
                      <span className="text-lg font-extrabold text-red-600">
                        {b.group}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 mt-0.5">
                        Find
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="rounded-2xl bg-slate-900 p-4 text-white flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-red-400">
                      Need blood urgently?
                    </p>
                    <p className="text-sm font-bold">
                      Browse live pending donation requests
                    </p>
                  </div>
                  <Link
                    href="/donation-requests"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white hover:bg-red-700 transition-colors"
                    aria-label="View pending requests"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">
            Why Choose LifePulse
          </span>
          <h2 className="section-heading">
            Built for Speed, Safety & Community Impact
          </h2>
          <p className="section-subtitle mx-auto">
            A streamlined platform empowering donors, volunteers, and hospital
            coordinators to respond to emergencies together.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURED_PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="card-surface flex h-full flex-col p-7 hover:border-red-200 hover:shadow-md"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* How It Works Row */}
        <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Register Your Blood Group",
                desc: "Sign up with your blood type, district, and upazila so nearby recipients can reach you.",
                icon: Users,
              },
              {
                step: "02",
                title: "Respond to Urgent Requests",
                desc: "Browse verified pending requests and confirm your willingness to donate with one click.",
                icon: Droplet,
              },
              {
                step: "03",
                title: "Save Lives & Track History",
                desc: "Coordinate hospital visits, mark donations done, and monitor your life-saving impact.",
                icon: CheckCircle2,
              },
            ].map((s) => (
              <div key={s.step} className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-extrabold text-white">
                  {s.step}
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-900">
                    {s.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CONTACT US SECTION */}
      <section
        id="contact"
        className="border-t border-slate-200/80 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            {/* Left Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-red-600">
                  Contact Us
                </span>
                <h2 className="section-heading">
                  Need Assistance or Emergency Blood Coordination?
                </h2>
                <p className="section-subtitle">
                  Our volunteer desk is available 24/7 to help hospitals,
                  donors, and families coordinate urgent blood donations.
                </p>
              </div>

              <div className="space-y-4">
                <div className="card-surface flex items-center gap-4 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <PhoneCall className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Emergency Hotline
                    </p>
                    <p className="text-base font-bold text-slate-900">
                      +880 1700-999-112
                    </p>
                  </div>
                </div>

                <div className="card-surface flex items-center gap-4 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Support Email
                    </p>
                    <p className="text-base font-bold text-slate-900">
                      support@lifepulse-blood.org
                    </p>
                  </div>
                </div>

                <div className="card-surface flex items-center gap-4 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Central Coordination Office
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      House 24, Road 7, Dhanmondi, Dhaka 1205
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Contact Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="card-surface p-6 sm:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, name: e.target.value })
                      }
                      placeholder="e.g. Rahim Uddin"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm({
                          ...contactForm,
                          email: e.target.value,
                        })
                      }
                      placeholder="you@example.com"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, phone: e.target.value })
                    }
                    placeholder="+880 1XXX-XXXXXX"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        message: e.target.value,
                      })
                    }
                    placeholder="Tell us how we can assist with blood donation or hospital coordination..."
                    className="input-field resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full sm:w-auto px-7 py-3"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
