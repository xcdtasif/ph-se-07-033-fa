"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { PageHeader } from "@/components/shared/page-header"
import { ScrollFade } from "@/components/ui/scroll-fade"
import { isSectionPath, type DashboardSection } from "@/lib/dashboard"
import { cn } from "@/lib/utils"

const OVERVIEW: DashboardSection = { href: "/dashboard", label: "Overview" }

/*
Semibold like the navbar links. The page on show is in full colour with a bar under it, sitting on
the row's line. The first tab (Overview) has no left padding, so its text lines up with the heading
and the content
*/
const tabClass = (active: boolean) =>
  cn(
    "focus-visible:ring-ring/50 relative flex h-10 shrink-0 items-center rounded-md px-3 text-sm font-semibold whitespace-nowrap transition-colors outline-none first:pl-0 first:after:left-0 focus-visible:ring-3 focus-visible:ring-inset",
    active
      ? "text-foreground after:bg-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full"
      : "text-muted-foreground hover:text-foreground",
  )

/*
Every dashboard page's top: the Dashboard heading, then a tab for the overview and each of the
role's pages. On a phone the tabs scroll sideways within the content width (ScrollFade, like the
status pills), starting at the current tab
*/
export function DashboardHeader({ sections }: { sections: DashboardSection[] }) {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  // A page under a section is that section's; any other is the overview, whichever role's it is
  const current = sections.find(({ href }) => isSectionPath(href, pathname)) ?? OVERVIEW

  // Centres the current tab in a row that scrolls, without moving the page
  useEffect(() => {
    const row = navRef.current?.firstElementChild
    const tab = row?.querySelector<HTMLElement>('[aria-current="page"]')

    if (row && tab) {
      row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2
    }
  }, [pathname])

  if (sections.length === 0) {
    return <DashboardHeaderSkeleton />
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Dashboard" />
      <nav ref={navRef} aria-label="Dashboard" className="border-foreground/25 border-b">
        {/* relative: the tabs' offsetLeft is measured from the row that scrolls */}
        <ScrollFade className="relative">
          <div className="flex w-max">
            {[OVERVIEW, ...sections].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={href === current.href ? "page" : undefined}
                className={tabClass(href === current.href)}
              >
                {label}
              </Link>
            ))}
          </div>
        </ScrollFade>
      </nav>
    </div>
  )
}

// Before the user is known: the heading, then the tabs' row, empty at its height
export function DashboardHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Dashboard" />
      <div className="border-foreground/25 h-10.25 border-b" aria-hidden="true" />
    </div>
  )
}
