import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import {
  parsePropertyFilter,
  PropertyStatusFilter,
} from "@/components/shared/property-status-filter"
import { buttonVariants } from "@/components/ui/button"
import { propertiesHref } from "@/lib/dashboard"
import { parsePage } from "@/lib/pagination"

import { LandlordProperties, LandlordPropertiesSkeleton } from "../_components/landlord-properties"

export const metadata: Metadata = {
  title: "Properties",
}

/*
Reads the URL, so it renders at request time. A new status or page keeps the current cards,
faded, until the next ones swap in (a transition), so nothing above them moves.
*/
async function PropertiesList({
  searchParams,
}: Pick<PageProps<"/dashboard/properties/landlord">, "searchParams">) {
  const query = await searchParams
  const page = parsePage(query.page)
  const filter = parsePropertyFilter(query.status)

  return (
    <div className="flex flex-col gap-6">
      <PropertyStatusFilter
        filter={filter}
        href={(option) => propertiesHref({ filter: option })}
        listId="properties"
        action={
          <Link
            href="/dashboard/properties/add"
            className={buttonVariants({ size: "sm", className: "text-sm" })}
          >
            Add property
          </Link>
        }
      />
      {/* A page change jumps here, to the first card */}
      <div id="properties" className="jump-target-4">
        <Suspense fallback={<LandlordPropertiesSkeleton />}>
          <LandlordProperties page={page} filter={filter} />
        </Suspense>
      </div>
    </div>
  )
}

// The first load: the status links' row too, so the cards don't move down when it arrives
function PropertiesPageSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="flex items-start justify-between gap-4">
        <div className="skeleton h-9 w-full max-w-xl rounded-lg" />
        <div className="skeleton h-7 w-26 shrink-0 rounded-lg" />
      </div>
      <LandlordPropertiesSkeleton />
    </div>
  )
}

// The landlord's own properties; the proxy shows it at /dashboard/properties
export default function LandlordPropertiesPage({
  searchParams,
}: PageProps<"/dashboard/properties/landlord">) {
  return (
    <section className="flex flex-col gap-6">
      <Suspense fallback={<PropertiesPageSkeleton />}>
        <PropertiesList searchParams={searchParams} />
      </Suspense>
    </section>
  )
}
