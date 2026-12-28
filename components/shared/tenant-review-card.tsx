import { formatDate } from "@/lib/format"
import type { PropertyReview } from "@/lib/types"

import { MessageText, MessageTextSkeleton } from "./message-text"
import { SkeletonText } from "./skeleton-text"
import { Stars, StarsSkeleton } from "./stars"

type TenantReviewCardProps = {
  review: Pick<PropertyReview, "rating" | "comment" | "createdAt"> & { tenant: { name: string } }
}

// A review in a property's list, on its public page and the landlord's: tenant, stars, comment, date
export function TenantReviewCard({ review }: TenantReviewCardProps) {
  return (
    <li className="bg-card flex flex-col gap-2 rounded-xl border p-4">
      <p className="font-medium">{review.tenant.name}</p>
      <div className="flex items-center gap-2 text-xs">
        <Stars rating={review.rating} />
      </div>
      <MessageText>{review.comment}</MessageText>
      <p className="text-muted-foreground text-xs">Reviewed on {formatDate(review.createdAt)}</p>
    </li>
  )
}

// A comment's length isn't known, so the card assumes two lines
export function TenantReviewCardSkeleton() {
  return (
    <div className="bg-card flex flex-col gap-2 rounded-xl border p-4">
      <SkeletonText className="w-32" />
      <StarsSkeleton className="text-xs" />
      <MessageTextSkeleton />
      <SkeletonText className="w-32 text-xs" />
    </div>
  )
}
