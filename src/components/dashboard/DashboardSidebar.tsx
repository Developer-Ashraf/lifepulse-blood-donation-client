"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";
import { clearStoredJwt } from "@/lib/api";
import { toast } from "sonner";
import {
  Droplet,
  LayoutDashboard,
  UserCircle,
  ListChecks,
  PlusCircle,
  Users,
  ClipboardList,
  HandCoins,
  Home,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface SidebarProps {
  user: {
    name: string;
    email: string;
    image?: string;
    role: string;
    status: string;
    bloodGroup?: string;
  };
}

export default function DashboardSidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = user.role || "donor";

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard Home",
      icon: LayoutDashboard,
      roles: ["donor", "volunteer", "admin"],
    },
    {
      href: "/dashboard/profile",
      label: "My Profile",
      icon: UserCircle,
      roles: ["donor", "volunteer", "admin"],
    },
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      icon: ListChecks,
      roles: ["donor", "volunteer", "admin"],
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: PlusCircle,
      roles: ["donor", "volunteer", "admin"],
    },
    {
      href: "/dashboard/all-users",
      label: "All Users",
      icon: Users,
      roles: ["admin"],
    },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Requests",
      icon: ClipboardList,
      roles: ["admin", "volunteer"],
    },
  ].filter((item) => item.roles.includes(role));

  const handleLogout = async () => {
    try {
      clearStoredJwt();
      await signOut();
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white shadow-md shadow-red-600/30">
            <Droplet className="h-5 w-5 fill-current" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white block leading-none">
              Life<span className="text-red-500">Pulse</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {role} portal
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* User Mini Profile */}
      <div className="border-b border-slate-800 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-700 bg-red-600/20 flex items-center justify-center text-red-400 font-bold text-sm">
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              user.name?.[0]?.toUpperCase()
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-white truncate">{user.name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="rounded-md bg-red-600/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-400">
                {role}
              </span>
              {user.status === "blocked" && (
                <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                  Blocked
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? "bg-red-600 text-white shadow-sm shadow-red-600/30"
                  : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-800 space-y-1">
          <Link
            href="/funding"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800/80 hover:text-white transition-all"
          >
            <HandCoins className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>Funding</span>
          </Link>
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800/80 hover:text-white transition-all"
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Back to Home</span>
          </Link>
        </div>
      </nav>

      {/* Footer Logout */}
      <div className="border-t border-slate-800 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sidebar Trigger Strip (Not a site navbar, just responsive drawer toggle) */}
      <div className="lg:hidden flex items-center justify-between bg-slate-950 px-4 py-3 text-white border-b border-slate-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white">
            <Droplet className="h-4 w-4 fill-current" />
          </div>
          <span className="text-base font-extrabold">
            Life<span className="text-red-500">Pulse</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800"
          aria-label="Open dashboard menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 xl:w-72 shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {SidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
