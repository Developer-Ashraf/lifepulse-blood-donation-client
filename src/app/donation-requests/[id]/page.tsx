export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";
import DonationDetailsClient from "./DonationDetailsClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function DonationRequestDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const session = await getServerSession();

  if (!session?.user) {
    redirect(`/login?callbackUrl=/donation-requests/${id}`);
  }

  return (
    <DonationDetailsClient
      requestId={id}
      user={{
        name: session.user.name,
        email: session.user.email,
        role: (session.user as any).role || "donor",
        status: (session.user as any).status || "active",
      }}
    />
  );
}
