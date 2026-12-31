import Link from "next/link";
import { Droplet, Phone, Mail, MapPin, Facebook, Instagram, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
                <Droplet className="h-5 w-5 fill-current" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Life<span className="text-red-500">Pulse</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Connecting voluntary blood donors with patients in critical need across all 64 districts of Bangladesh. Every single drop saves up to three lives.
            </p>
            {/* Social Links — Using NEW X logo (no old Twitter bird) */}
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (formerly Twitter)"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-red-600 hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-4 w-4 fill-current"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-red-600 hover:text-white"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-red-600 hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-red-600 hover:text-white"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-red-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/donation-requests"
                  className="hover:text-red-400 transition-colors"
                >
                  Pending Blood Requests
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="hover:text-red-400 transition-colors"
                >
                  Search Verified Donors
                </Link>
              </li>
              <li>
                <Link
                  href="/funding"
                  className="hover:text-red-400 transition-colors"
                >
                  Support & Funding
                </Link>
              </li>
            </ul>
          </div>

          {/* Donor Resources */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Get Involved
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/register"
                  className="hover:text-red-400 transition-colors"
                >
                  Register as a Donor
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/create-donation-request"
                  className="hover:text-red-400 transition-colors"
                >
                  Request Blood Urgently
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="hover:text-red-400 transition-colors"
                >
                  Donor Dashboard
                </Link>
              </li>
              <li>
                <a
                  href="/#contact"
                  className="hover:text-red-400 transition-colors"
                >
                  Emergency Helpline
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              24/7 Emergency Desk
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                <span>+880 1700-999-112 (Emergency Hotline)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                <span>support@lifepulse-blood.org</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                <span>House 24, Road 7, Dhanmondi, Dhaka 1205, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} LifePulse Blood Donation Network. All rights reserved.</p>
          <p>Built with care for humanity & rapid emergency blood response.</p>
        </div>
      </div>
    </footer>
  );
}
