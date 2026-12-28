import { Suspense } from "react"

import { getCurrentUser } from "@/lib/auth-fetch"
import { DASHBOARD_SECTIONS } from "@/lib/dashboard"

import { DashboardHeader, DashboardHeaderSkeleton } from "./_components/dashboard-header"

// The tabs differ by role, so they wait for the user; if it can't be read, the page shows why
async function Header() {
  const user = await getCurrentUser()

  return <DashboardHeader sections={user.success ? DASHBOARD_SECTIONS[user.data.role] : []} />
}

/*
Every dashboard page under one heading and row of tabs, which stay put while the pages below
change. The tab marks the page, so pages have no heading of their own
*/
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <Suspense fallback={<DashboardHeaderSkeleton />}>
        <Header />
      </Suspense>
      {children}
    </div>
  )
}
