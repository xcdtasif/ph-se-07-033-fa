import type { Metadata } from "next"
import { Suspense } from "react"

import { LandlordOverview, LandlordOverviewSkeleton } from "../_components/landlord-overview"

export const metadata: Metadata = {
  title: "Dashboard",
}

// The landlord's figures under the dashboard's tabs; the proxy shows it at /dashboard
export default function LandlordDashboardPage() {
  return (
    <Suspense fallback={<LandlordOverviewSkeleton />}>
      <LandlordOverview />
    </Suspense>
  )
}
