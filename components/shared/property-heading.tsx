import { MapPin } from "lucide-react"

import type { Property } from "@/lib/types"

import { SkeletonText } from "./skeleton-text"

// A property page's heading, on its public page and the landlord's: category, name and location
export function PropertyHeading({
  property: { name, category, location },
  inDashboard = false,
}: {
  property: Pick<Property, "name" | "category" | "location">
  // Under the Dashboard heading, so a level below it
  inDashboard?: boolean
}) {
  const Name = inDashboard ? "h2" : "h1"

  return (
    <div className="flex flex-col gap-2">
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        {category.name}
      </p>
      <Name className="text-2xl font-semibold tracking-tight">{name}</Name>
      <p className="text-muted-foreground flex items-center gap-1 text-sm">
        <MapPin className="size-4 shrink-0" aria-hidden="true" />
        {location}
      </p>
    </div>
  )
}

export function PropertyHeadingSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-hidden="true">
      <SkeletonText className="w-24 text-xs" />
      <SkeletonText className="w-2/3 max-w-sm text-2xl" />
      <SkeletonText className="w-48 text-sm" />
    </div>
  )
}
