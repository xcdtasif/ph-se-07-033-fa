import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { ApiError } from "@/components/shared/api-error"
import { PageHeader } from "@/components/shared/page-header"
import { PropertyHeading, PropertyHeadingSkeleton } from "@/components/shared/property-heading"
import { propertyStatusLabel } from "@/components/shared/property-status-badge"
import { SkeletonText } from "@/components/shared/skeleton-text"
import { Card, CardContent } from "@/components/ui/card"
import { formatDate, formatMoney } from "@/lib/format"
import { parsePage } from "@/lib/pagination"
import { getProperty } from "@/lib/properties"

import { PropertyGallery } from "./_components/property-gallery"
import { PropertyReviews, PropertyReviewsSkeleton } from "./_components/property-reviews"
import { RequestToRent } from "./_components/request-to-rent"

export async function generateMetadata({
  params,
}: PageProps<"/properties/[id]">): Promise<Metadata> {
  const { id } = await params
  const result = await getProperty(id)

  return { title: result.success ? result.data.name : "Property" }
}

/*
Desktop: the photos, description and reviews on the left, the title and rent card beside them,
staying in view while the left scrolls (top: where they start, under the back link). Phones: the
columns dissolve (`contents`) and the parts' `order` puts the title first, the card after the photos
*/
const COLUMNS = "grid gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
const SIDE_COLUMN =
  "contents lg:sticky lg:top-36.25 lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-6 lg:self-start"
const MAIN_COLUMN = "contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-8"

// A missing, hidden or malformed id is a 404 page; other failures show in place
async function PropertyDetails({ params, searchParams }: PageProps<"/properties/[id]">) {
  const { id } = await params
  const result = await getProperty(id)

  if (!result.success) {
    if (result.statusCode === 404 || result.statusCode === 400) {
      notFound()
    }

    return <ApiError error={result} />
  }

  const property = result.data
  const { averageRating, reviewCount } = property
  const details = [
    { label: "Deposit", value: formatMoney(property.deposit) },
    { label: "Status", value: propertyStatusLabel(property.status) },
    { label: "Landlord", value: property.landlord.name },
    {
      label: "Rating (Reviews)",
      value: averageRating === null ? "N/A" : `${averageRating.toFixed(1)} (${reviewCount})`,
    },
    { label: "Listed since", value: formatDate(property.createdAt) },
  ]

  return (
    <div className={COLUMNS}>
      <div className={SIDE_COLUMN}>
        <div className="order-1">
          <PropertyHeading property={property} />
        </div>
        <Card className="order-3">
          <CardContent className="flex flex-col gap-4">
            {/* One text-2xl line, as tall as its skeleton; the smaller "/ month" sits inside it */}
            <p className="text-2xl">
              <span className="font-semibold">{formatMoney(property.rent)}</span>
              <span className="text-muted-foreground text-sm"> / month</span>
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {details.map(({ label, value }) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="truncate text-right">{value}</dd>
                </div>
              ))}
            </dl>
            {/*
              The footer, as on the request cards: mt-2 on top of the 1rem gap is 1.5rem
              above the line, 1rem below. A note is as tall as the button.
              */}
            <div className="divider-dashed mt-2 flex justify-center pt-4">
              <Suspense fallback={<div className="skeleton h-7 w-32 rounded-lg" />}>
                <RequestToRent property={property} />
              </Suspense>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className={MAIN_COLUMN}>
        <div className="order-2">
          <PropertyGallery images={property.images} name={property.name} />
        </div>
        <section aria-labelledby="description-heading" className="order-4 flex flex-col gap-2">
          <h2 id="description-heading" className="text-lg font-semibold">
            Description
          </h2>
          <p className="text-muted-foreground whitespace-pre-line">{property.description}</p>
        </section>
        <section aria-labelledby="reviews-heading" className="order-5 flex flex-col gap-4">
          <h2 id="reviews-heading" className="text-lg font-semibold">
            Reviews
          </h2>
          {/* A page change jumps here, to the first review */}
          <div id="reviews" className="jump-target-4">
            <Suspense fallback={<PropertyReviewsSkeleton count={reviewCount} />}>
              <ReviewsPage propertyId={property.id} searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
      </div>
    </div>
  )
}

// Reads the URL, so it renders at request time; a new page shows the skeleton again
async function ReviewsPage({
  propertyId,
  searchParams,
}: {
  propertyId: string
  searchParams: PageProps<"/properties/[id]">["searchParams"]
}) {
  const page = parsePage((await searchParams).reviewsPage)

  // No Suspense key: a page change keeps the current reviews until the next page swaps in
  return <PropertyReviews propertyId={propertyId} page={page} />
}

/*
The page while the property loads, in the same grid as PropertyDetails: the title block, photo
and thumbnails, the rent card (a row per detail), the description, then the reviews
*/
function PropertyDetailsSkeleton() {
  return (
    <div className={COLUMNS} aria-hidden="true">
      <div className={SIDE_COLUMN}>
        <div className="order-1">
          <PropertyHeadingSkeleton />
        </div>
        <Card className="order-3">
          <CardContent className="flex flex-col gap-4">
            <SkeletonText className="w-40 text-2xl" />
            <div className="flex flex-col gap-2 text-sm">
              {Array.from({ length: 5 }, (_, index) => (
                <SkeletonText key={index} />
              ))}
            </div>
            <div className="divider-dashed mt-2 flex justify-center pt-4">
              <div className="skeleton h-7 w-32 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className={MAIN_COLUMN}>
        <div className="order-2 flex flex-col gap-3">
          <div className="skeleton aspect-3/2 rounded-xl" />
          <div className="flex gap-3">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="pb-2.5">
                <div className="skeleton aspect-3/2 w-24 rounded-lg sm:w-32" />
              </div>
            ))}
          </div>
        </div>
        <div className="order-4 flex flex-col gap-2">
          <SkeletonText className="w-28 text-lg" />
          <div>
            <SkeletonText />
            <SkeletonText />
            <SkeletonText className="w-1/2" />
          </div>
        </div>
        <div className="order-5 flex flex-col gap-4">
          <SkeletonText className="w-20 text-lg" />
          <PropertyReviewsSkeleton count={3} />
        </div>
      </div>
    </div>
  )
}

export default function PropertyPage(props: PageProps<"/properties/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader back={{ href: "/properties", label: "All properties" }} />
      <Suspense fallback={<PropertyDetailsSkeleton />}>
        <PropertyDetails {...props} />
      </Suspense>
    </div>
  )
}
