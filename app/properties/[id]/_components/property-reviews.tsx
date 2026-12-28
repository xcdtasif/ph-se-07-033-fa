import { ApiError } from "@/components/shared/api-error"
import { Pagination, PaginationSkeleton } from "@/components/shared/pagination"
import { SkeletonText } from "@/components/shared/skeleton-text"
import { TenantReviewCard, TenantReviewCardSkeleton } from "@/components/shared/tenant-review-card"
import { getPropertyReviews } from "@/lib/properties"

const REVIEWS_PAGE_SIZE = 6

export async function PropertyReviews({ propertyId, page }: { propertyId: string; page: number }) {
  const result = await getPropertyReviews(propertyId, page, REVIEWS_PAGE_SIZE)

  if (!result.success) {
    return <ApiError error={result} />
  }

  const { data: reviews, meta } = result
  const total = meta?.total ?? reviews.length
  const totalPages = Math.max(1, Math.ceil(total / REVIEWS_PAGE_SIZE))

  if (reviews.length === 0) {
    return (
      <p className="text-muted-foreground empty-state">
        {total > 0 ? "There are no reviews on this page." : "No reviews yet."}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* A card per review, two per row from a tablet up */}
      <ul className="grid gap-4 sm:grid-cols-2">
        {reviews.map((review) => (
          <TenantReviewCard key={review.id} review={review} />
        ))}
      </ul>
      <Pagination
        label="Reviews pagination"
        page={page}
        totalPages={totalPages}
        href={(target) =>
          target === 1
            ? `/properties/${propertyId}`
            : `/properties/${propertyId}?reviewsPage=${target}`
        }
        scrollTo="reviews"
      />
    </div>
  )
}

/*
The reviews while they load. `count` is how many to expect (the property's review count,
up to a page): none shows the empty box, so the section is as tall as what replaces it.
*/
export function PropertyReviewsSkeleton({ count }: { count: number }) {
  if (count === 0) {
    return (
      <div className="empty-state" aria-hidden="true">
        <SkeletonText className="mx-auto w-28" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: Math.min(count, REVIEWS_PAGE_SIZE) }, (_, index) => (
          <TenantReviewCardSkeleton key={index} />
        ))}
      </div>
      <PaginationSkeleton />
    </div>
  )
}
