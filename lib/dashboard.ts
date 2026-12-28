import type { PropertyFilter } from "@/components/shared/property-status-filter"
import type { ReviewFilter } from "@/components/shared/review-filter"

import type { RequestStatus, UserRole } from "./types"

export type DashboardSection = {
  href: string
  label: string
  // The role has this page only, not the pages under it (the landlord's property pages)
  exact?: boolean
}

/*
The dashboard pages each role has, shown as tabs above every dashboard page. The proxy sends a
role away from another role's page.
*/
export const DASHBOARD_SECTIONS: Record<UserRole, DashboardSection[]> = {
  TENANT: [
    { href: "/dashboard/requests", label: "Requests" },
    { href: "/dashboard/payments", label: "Payments" },
    { href: "/dashboard/reviews", label: "Reviews" },
  ],
  LANDLORD: [
    { href: "/dashboard/properties", label: "Properties" },
    { href: "/dashboard/requests", label: "Requests" },
  ],
  ADMIN: [
    { href: "/dashboard/users", label: "Users" },
    { href: "/dashboard/categories", label: "Categories" },
    { href: "/dashboard/properties", label: "Properties", exact: true },
    { href: "/dashboard/requests", label: "Requests" },
    { href: "/dashboard/reviews", label: "Reviews" },
  ],
}

// Whether a path is this section's page or one below it (a property's), a role's version included
export const isSectionPath = (href: string, pathname: string) =>
  pathname === href || pathname.startsWith(`${href}/`)

// A list page's URL with its filters, leaving empty ones and page 1 out of the query
export const queryHref = (
  path: string,
  filters: Record<string, string | undefined>,
  page: number,
) => {
  const query = new URLSearchParams()

  for (const [name, value] of Object.entries(filters)) {
    if (value) {
      query.set(name, value)
    }
  }

  if (page > 1) {
    query.set("page", String(page))
  }

  const text = query.toString()

  return text ? `${path}?${text}` : path
}

// The requests page's URL for a status filter and page, leaving defaults out of the query
export const requestsHref = (status?: RequestStatus, page = 1) =>
  queryHref("/dashboard/requests", { status }, page)

/*
The properties page's URL for a filter, search (the admin's) and page, leaving defaults out of
the query
*/
export const propertiesHref = ({
  filter,
  search,
  page = 1,
}: {
  filter?: PropertyFilter
  search?: string
  page?: number
} = {}) => queryHref("/dashboard/properties", { status: filter, search }, page)

// The reviews page's URL for a filter (the admin's) and page, leaving defaults out of the query
export const reviewsHref = ({ filter, page = 1 }: { filter?: ReviewFilter; page?: number } = {}) =>
  queryHref("/dashboard/reviews", { status: filter }, page)

// The categories page's URL for a search and page, leaving defaults out of the query
export const categoriesHref = ({ search, page = 1 }: { search?: string; page?: number } = {}) =>
  queryHref("/dashboard/categories", { search }, page)
