import type { Metadata } from "next"
import { Suspense } from "react"

import { TenantOverview, TenantOverviewSkeleton } from "../_components/tenant-overview"

export const metadata: Metadata = {
  title: "Dashboard",
}

// The tenant's request counts under the dashboard's tabs; the proxy shows it at /dashboard
export default function TenantDashboardPage() {
  return (
    <Suspense fallback={<TenantOverviewSkeleton />}>
      <TenantOverview />
    </Suspense>
  )
}
