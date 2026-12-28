import Link from "next/link"
import { Suspense } from "react"

import { ApiError } from "@/components/shared/api-error"
import { PropertyGrid, PropertyGridSkeleton } from "@/components/shared/property-grid"
import { buttonVariants } from "@/components/ui/button"
import { getCategories } from "@/lib/categories"
import { getProperties } from "@/lib/properties"

import { HeroPhoto, HeroPhotoSkeleton } from "./_components/hero-photo"
import { HeroSearch, HeroSearchSkeleton } from "./_components/hero-search"

const RECENT_COUNT = 6

// The available properties, newest first; 50 is the most the backend returns at once
const getAvailable = () => getProperties("limit=50")

async function AvailablePhotos() {
  const result = await getAvailable()
  const properties = result.success ? result.data : []

  // The recent ones, just below, come last
  const ordered = [...properties.slice(RECENT_COUNT), ...properties.slice(0, RECENT_COUNT)]

  return (
    <HeroPhoto
      properties={ordered.map(({ id, name, location, rent, images }) => ({
        id,
        name,
        location,
        rent,
        image: images[0],
      }))}
    />
  )
}

async function HeroSearchForm() {
  const result = await getCategories()

  // Without the categories the other fields still work
  return <HeroSearch categories={result.success ? result.data : []} />
}

async function RecentProperties() {
  const result = await getAvailable()

  // Only this section shows the failure; the rest of the home page still works
  if (!result.success) {
    return <ApiError error={result} />
  }

  const properties = result.data.slice(0, RECENT_COUNT)

  if (properties.length === 0) {
    return (
      <p className="text-muted-foreground empty-state">
        No properties are listed yet. Check back soon.
      </p>
    )
  }

  return <PropertyGrid properties={properties} />
}

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16">
      {/* Search left and photo right on desktop; on phones the photo follows the search */}
      <section className="grid items-center gap-8 lg:grid-cols-2 lg:py-8">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Find your next home with RentNest
            </h1>
            <p className="text-muted-foreground text-lg text-pretty">
              Search for properties, send requests to landlords, and pay deposits securely.
            </p>
          </div>
          <Suspense fallback={<HeroSearchSkeleton />}>
            <HeroSearchForm />
          </Suspense>
        </div>
        <Suspense fallback={<HeroPhotoSkeleton />}>
          <AvailablePhotos />
        </Suspense>
      </section>

      <section aria-labelledby="recent-heading" className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="recent-heading" className="text-2xl font-semibold tracking-tight">
            Recently added
          </h2>
          <Link
            href="/properties"
            className={buttonVariants({ variant: "outline", size: "sm", className: "text-sm" })}
          >
            View all
          </Link>
        </div>
        <Suspense fallback={<PropertyGridSkeleton count={RECENT_COUNT} />}>
          <RecentProperties />
        </Suspense>
      </section>
    </div>
  )
}
