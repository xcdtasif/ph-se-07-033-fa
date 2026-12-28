import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminOverview, AdminOverviewSkeleton } from "../_components/admin-overview"

export const metadata: Metadata = {
  title: "Dashboard",
}

// The platform's figures under the dashboard's tabs; the proxy shows it at /dashboard
export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminOverviewSkeleton />}>
      <AdminOverview />
    </Suspense>
  )
}
