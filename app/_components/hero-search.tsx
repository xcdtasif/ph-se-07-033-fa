"use client"

import { Search } from "lucide-react"
import Form from "next/form"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

import { DEFAULT_SORT, toQueryString } from "@/app/properties/_schemas/property-filters"
import { CategorySelect } from "@/components/shared/category-select"
import { SearchInput } from "@/components/shared/search-input"
import { SkeletonText } from "@/components/shared/skeleton-text"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { MAX_AMOUNT, toAmountDigits } from "@/lib/amount"
import { NO_AUTOFILL } from "@/lib/form"
import { formatNumber } from "@/lib/format"
import type { Category } from "@/lib/types"

const GRID_CLASS = "grid gap-4 sm:grid-cols-2"

/*
Opens /properties with these filters set. Submitting builds the URL here so empty fields are left
out of it; before the page is interactive the browser submits the named fields itself, and
/properties ignores the empty ones
*/
export function HeroSearch({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [search, setSearch] = useState("")
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [maxRent, setMaxRent] = useState("")

  return (
    <Form
      action="/properties"
      role="search"
      aria-label="Search properties"
      onSubmit={(event) => {
        event.preventDefault()
        const query = toQueryString({
          search: search.trim() || undefined,
          categoryId: categoryId ?? undefined,
          maxRent: maxRent ? Number(maxRent) : undefined,
          sort: DEFAULT_SORT,
          page: 1,
        })
        startTransition(() => router.push(query ? `/properties?${query}` : "/properties"))
      }}
      className={GRID_CLASS}
    >
      <Field className="sm:col-span-2">
        <FieldLabel htmlFor="hero-search">Search</FieldLabel>
        <SearchInput
          id="hero-search"
          name="search"
          placeholder="Name, location or description"
          maxLength={100}
          {...NO_AUTOFILL}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onClear={() => setSearch("")}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="hero-category">Category</FieldLabel>
        <CategorySelect
          id="hero-category"
          categories={categories}
          value={categoryId}
          onValueChange={setCategoryId}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="hero-max-rent">Max rent (BDT)</FieldLabel>
        <Input
          className="bg-card"
          id="hero-max-rent"
          name="maxRent"
          inputMode="numeric"
          {...NO_AUTOFILL}
          placeholder={formatNumber(MAX_AMOUNT)}
          value={maxRent}
          onChange={(event) => setMaxRent(toAmountDigits(event.target.value))}
        />
      </Field>

      <Button type="submit" size="lg" disabled={pending} className="mt-2 sm:col-span-2">
        <Search aria-hidden="true" />
        Search properties
      </Button>
    </Form>
  )
}

function FieldSkeleton({ className }: { className?: string }) {
  return (
    <div className={className}>
      <SkeletonText className="w-24 text-sm leading-snug" />
      <div className="skeleton mt-2 h-8 rounded-lg" />
    </div>
  )
}

// The form while the categories load: the same grid, fields and button
export function HeroSearchSkeleton() {
  return (
    <div aria-hidden="true" className={GRID_CLASS}>
      <FieldSkeleton className="sm:col-span-2" />
      <FieldSkeleton />
      <FieldSkeleton />
      <div className="skeleton mt-2 h-9 rounded-lg sm:col-span-2" />
    </div>
  )
}
