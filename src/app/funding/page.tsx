export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";
import FundingClient from "./FundingClient";

export default async function FundingPage() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/funding");
  }

  return <FundingClient userName={session.user.name} />;
}
