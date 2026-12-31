export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const user = session.user as any;

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col lg:flex-row">
      <DashboardSidebar
        user={{
          name: user.name,
          email: user.email,
          image: user.image || "",
          role: user.role || "donor",
          status: user.status || "active",
          bloodGroup: user.bloodGroup || "",
        }}
      />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 xl:p-10">
        {children}
      </main>
    </div>
  );
}
