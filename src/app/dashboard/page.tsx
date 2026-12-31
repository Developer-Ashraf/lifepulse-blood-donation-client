export const dynamic = "force-dynamic";

import { getServerSession } from "@/lib/server-session";
import DashboardHomeClient from "@/components/dashboard/DashboardHomeClient";

export default async function DashboardHomePage() {
  const session = await getServerSession();
  const user = session?.user as any;

  return (
    <DashboardHomeClient
      userName={user?.name || "Donor"}
      role={user?.role || "donor"}
    />
  );
}
