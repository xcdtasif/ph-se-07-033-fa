import Link from "next/link"
import { Suspense } from "react"

import { buttonVariants } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth-fetch"

import { AuthLink } from "./auth-link"
import { HomeLink } from "./home-link"
import { LogoutButton } from "./logout-button"
import { MenuButton, MobileMenu } from "./mobile-menu"
import { NavLink } from "./nav-link"
import { ThemeToggle } from "./theme-toggle"

// Whether someone is logged in. Reads the session, so callers sit inside <Suspense>.
async function readLoggedIn(): Promise<boolean> {
  return (await getCurrentUser()).success
}

// Desktop: Properties, then Dashboard once logged in
async function NavbarLinks() {
  const loggedIn = await readLoggedIn()

  return (
    <ul className="flex items-center gap-1">
      <li>
        <NavLink href="/properties">Properties</NavLink>
      </li>
      {loggedIn && (
        <li>
          <NavLink href="/dashboard">Dashboard</NavLink>
        </li>
      )}
    </ul>
  )
}

/*
Desktop: Log out and Profile, or Log in and Sign up
*/
async function NavbarAccount() {
  const loggedIn = await readLoggedIn()

  return loggedIn ? (
    <>
      <LogoutButton />
      <Link href="/profile" className={buttonVariants()}>
        Profile
      </Link>
    </>
  ) : (
    <>
      <AuthLink href="/login" className={buttonVariants({ variant: "outline" })}>
        Log in
      </AuthLink>
      <AuthLink href="/signup" className={buttonVariants()}>
        Sign up
      </AuthLink>
    </>
  )
}

// Below desktop width: the links and account buttons in a sheet
async function NavbarMobileMenu() {
  return <MobileMenu loggedIn={await readLoggedIn()} />
}

/*
Desktop: the brand, the links centred together, the theme toggle and account buttons.
Smaller screens: the brand, the theme toggle and a menu button. The parts that depend on the
session stream in at the same size as their placeholders.
*/
export function Navbar() {
  return (
    <header className="bg-card sticky top-0 z-40 border-b">
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4 lg:grid lg:grid-cols-[1fr_auto_1fr]"
      >
        <HomeLink className="justify-self-start text-lg font-semibold" />
        {/* One skeleton for both links while the session loads */}
        <div className="hidden lg:block">
          <Suspense fallback={<div className="skeleton h-8 w-44 rounded-lg" aria-hidden="true" />}>
            <NavbarLinks />
          </Suspense>
        </div>
        <div className="hidden items-center gap-2 justify-self-end lg:flex">
          <ThemeToggle />
          {/* As wide as either pair of buttons, so the toggle beside them never moves */}
          <div className="flex min-w-36 justify-end gap-2">
            <Suspense
              fallback={<div className="skeleton h-8 w-36 rounded-lg" aria-hidden="true" />}
            >
              <NavbarAccount />
            </Suspense>
          </div>
        </div>
        {/* The menu button's placeholder is its own size, so the toggle needn't wait for it */}
        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <Suspense fallback={<MenuButton disabled />}>
            <NavbarMobileMenu />
          </Suspense>
        </div>
      </nav>
    </header>
  )
}
