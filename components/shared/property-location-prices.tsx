import { MapPin } from "lucide-react"

import { formatMoney } from "@/lib/format"
import type { Property } from "@/lib/types"

type PropertyLocationPricesProps = {
  property: Pick<Property, "location" | "rent" | "deposit">
}

// The two rows under a property's name on the landlord's property cards and the tenant's requests
export function PropertyLocationPrices({ property }: PropertyLocationPricesProps) {
  return (
    <>
      <p className="text-muted-foreground flex items-center gap-1 text-sm">
        <MapPin className="size-4 shrink-0" aria-hidden="true" />
        <span className="line-clamp-1">{property.location}</span>
      </p>
      {/* On a narrow screen it wraps between the two prices, never inside one */}
      <p className="flex flex-wrap gap-x-2 text-sm">
        <span className="whitespace-nowrap">
          {formatMoney(property.rent)}
          <span className="text-muted-foreground"> / month</span>
        </span>
        <span className="whitespace-nowrap">
          {formatMoney(property.deposit)}
          <span className="text-muted-foreground"> deposit</span>
        </span>
      </p>
    </>
  )
}
