"use client"

import { SlidersHorizontal } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, useTransition, type ChangeEvent } from "react"

import { CategorySelect } from "@/components/shared/category-select"
import { useFadeWhilePending } from "@/components/shared/scroll-link"
import { SearchInput } from "@/components/shared/search-input"
import { SkeletonText } from "@/components/shared/skeleton-text"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MAX_AMOUNT, toAmountDigits } from "@/lib/amount"
import { NO_AUTOFILL } from "@/lib/form"
import { formatNumber } from "@/lib/format"
import type { Category } from "@/lib/types"
import { cn } from "@/lib/utils"

import {
  DEFAULT_SORT,
  SORT_OPTIONS,
  toQueryString,
  type PropertyFilters,
} from "../_schemas/property-filters"

type PropertyFiltersFormProps = {
  categories: Category[]
  filters: PropertyFilters
}

// The fields as typed; rent stays text so a box can be empty
type Values = {
  search: string
  categoryId: string | null
  minRent: string
  maxRent: string
  sort: string
}

/*
Bare fields on the page, white like cards. 1rem more below than the page's gap (2.5rem in all), so
the results don't read as one more field, stacked 1rem apart on a phone
*/
const GRID_CLASS = "mb-4 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-6"

// Typing waits for a pause this long before applying; picking from a list applies at once
const TYPING_DELAY = 400

const toValues = (filters: PropertyFilters): Values => ({
  search: filters.search ?? "",
  categoryId: filters.categoryId ?? null,
  minRent: filters.minRent?.toString() ?? "",
  maxRent: filters.maxRent?.toString() ?? "",
  sort: filters.sort,
})

// Empty fields and defaults are left out (no `search=&minRent=` noise); a change starts from page 1
const toQuery = (values: Values) =>
  toQueryString({
    search: values.search.trim() || undefined,
    categoryId: values.categoryId ?? undefined,
    // Number() drops leading zeros, so 007 becomes 7
    minRent: values.minRent ? Number(values.minRent) : undefined,
    maxRent: values.maxRent ? Number(values.maxRent) : undefined,
    sort: values.sort,
    page: 1,
  })

const toDigits = (event: ChangeEvent<HTMLInputElement>) => toAmountDigits(event.target.value)

/*
Filters live in the URL and apply as they change, replacing the URL so Back
leaves the page instead of stepping through each keystroke. The fields are kept
in state, not remounted per URL, so typing keeps focus while results load.
*/
export function PropertyFiltersForm({ categories, filters }: PropertyFiltersFormProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  // The current results stay, faded, while the new ones load
  useFadeWhilePending("results", pending)
  const [values, setValues] = useState(() => toValues(filters))
  const [rangeError, setRangeError] = useState(false)
  // Phones only: the fields after the search, closed at first so the results are in view
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  /*
  A URL this form didn't produce (Back/Forward, a pagination link) resets the
  fields to it. The form's own URL is skipped, or typing done while it loaded
  would be undone.
  */
  const urlQuery = toQueryString(filters)
  const [seenQuery, setSeenQuery] = useState(urlQuery)
  const [appliedQuery, setAppliedQuery] = useState(urlQuery)

  if (urlQuery !== seenQuery) {
    setSeenQuery(urlQuery)

    if (urlQuery !== appliedQuery) {
      setValues(toValues(filters))
      setAppliedQuery(urlQuery)
      setRangeError(false)
    }
  }

  // A pending apply mustn't navigate after leaving the page
  useEffect(() => () => clearTimeout(timer.current), [])

  const apply = (next: Values) => {
    clearTimeout(timer.current)

    if (next.minRent && next.maxRent && Number(next.minRent) > Number(next.maxRent)) {
      setRangeError(true)
      return
    }

    setRangeError(false)
    const query = toQuery(next)

    if (query === urlQuery) {
      return
    }

    setAppliedQuery(query)
    startTransition(() =>
      router.replace(query ? `/properties?${query}` : "/properties", { scroll: false }),
    )
  }

  const update = (change: Partial<Values>, delay = 0) => {
    const next = { ...values, ...change }
    setValues(next)
    clearTimeout(timer.current)

    if (delay) {
      timer.current = setTimeout(() => apply(next), delay)
    } else {
      apply(next)
    }
  }

  return (
    <form
      // Enter applies right away instead of waiting for the pause
      onSubmit={(event) => {
        event.preventDefault()
        apply(values)
      }}
      noValidate
      aria-busy={pending}
      aria-label="Filter properties"
      className={GRID_CLASS}
    >
      <Field className="sm:col-span-2">
        <FieldLabel htmlFor="search">Search</FieldLabel>
        <div className="flex gap-2">
          <SearchInput
            id="search"
            name="search"
            placeholder="Name, location or description"
            maxLength={100}
            {...NO_AUTOFILL}
            value={values.search}
            onChange={(event) => update({ search: event.target.value }, TYPING_DELAY)}
            onClear={() => update({ search: "" })}
          />
          <Button
            variant="outline"
            aria-expanded={open}
            aria-controls="more-filters"
            onClick={() => setOpen(!open)}
            className="bg-card dark:bg-card sm:hidden"
          >
            <SlidersHorizontal aria-hidden="true" />
            Filters
          </Button>
        </div>
      </Field>

      {/* `contents`, so the fields are cells of the form's grid */}
      <div id="more-filters" className={cn("sm:contents", open ? "contents" : "hidden")}>
        <Field>
          <FieldLabel htmlFor="categoryId">Category</FieldLabel>
          <CategorySelect
            id="categoryId"
            categories={categories}
            value={values.categoryId}
            onValueChange={(categoryId) => update({ categoryId })}
          />
        </Field>

        <Field data-invalid={rangeError}>
          <FieldLabel htmlFor="minRent">Min rent (BDT)</FieldLabel>
          <Input
            className="bg-card"
            id="minRent"
            name="minRent"
            inputMode="numeric"
            {...NO_AUTOFILL}
            placeholder="0"
            value={values.minRent}
            onChange={(event) => update({ minRent: toDigits(event) }, TYPING_DELAY)}
            aria-invalid={rangeError}
            aria-describedby={rangeError ? "rent-error" : undefined}
          />
        </Field>

        <Field data-invalid={rangeError}>
          <FieldLabel htmlFor="maxRent">Max rent (BDT)</FieldLabel>
          <Input
            className="bg-card"
            id="maxRent"
            name="maxRent"
            inputMode="numeric"
            {...NO_AUTOFILL}
            placeholder={formatNumber(MAX_AMOUNT)}
            value={values.maxRent}
            onChange={(event) => update({ maxRent: toDigits(event) }, TYPING_DELAY)}
            aria-invalid={rangeError}
            aria-describedby={rangeError ? "rent-error" : undefined}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="sort">Sort by</FieldLabel>
          <Select
            id="sort"
            items={SORT_OPTIONS}
            value={values.sort}
            onValueChange={(sort) => update({ sort: sort ?? DEFAULT_SORT })}
          >
            <SelectTrigger className="bg-card w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      {/* One message for the pair, across the whole form, so the grid doesn't jump */}
      {rangeError && (
        <FieldError id="rent-error" className="text-center sm:col-span-2 lg:col-span-6">
          Min rent can't be greater than the max rent
        </FieldError>
      )}
    </form>
  )
}

// One field while it loads: its label line, then a box the height of the input
function FieldSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <SkeletonText className="w-24 text-sm leading-snug" />
      <div className="skeleton h-8 rounded-lg" />
    </div>
  )
}

// The form while the categories load: the same grid and fields, on phones the search and button
export function PropertyFiltersFormSkeleton() {
  return (
    <div aria-hidden="true" className={GRID_CLASS}>
      <div className="flex items-end gap-2 sm:col-span-2">
        <FieldSkeleton className="flex-1" />
        <div className="skeleton h-8 w-22 rounded-lg sm:hidden" />
      </div>
      <FieldSkeleton className="hidden sm:flex" />
      <FieldSkeleton className="hidden sm:flex" />
      <FieldSkeleton className="hidden sm:flex" />
      <FieldSkeleton className="hidden sm:flex" />
    </div>
  )
}
