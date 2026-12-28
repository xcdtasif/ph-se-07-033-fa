"use client"

import { Pause, Play } from "lucide-react"
import Link from "next/link"
import { useEffect, useState, useSyncExternalStore } from "react"

import { PropertyImage } from "@/components/shared/property-image"
import { formatMoney } from "@/lib/format"
import type { Property } from "@/lib/types"
import { cn } from "@/lib/utils"

const FRAME_CLASS = "relative aspect-3/2 w-full overflow-hidden rounded-xl lg:aspect-4/3"

const IMAGE_PROPS = {
  fill: true,
  sizes: "(min-width: 1152px) 544px, (min-width: 1024px) 50vw, 100vw",
  loading: "eager",
  className: "object-cover",
} as const

// How long each property stays
const SLIDE_TIME = 6000

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

const useReducedMotion = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = matchMedia(REDUCED_MOTION)
      query.addEventListener("change", onChange)

      return () => query.removeEventListener("change", onChange)
    },
    () => matchMedia(REDUCED_MOTION).matches,
    () => false,
  )

export type HeroProperty = Pick<Property, "id" | "name" | "location" | "rent"> & { image?: string }

/*
The properties one at a time, each fading in over the last: a photo linking to the property's page,
its name, location and rent across the bottom. It waits while pointed at or focused, and for good
once paused; it starts paused for people who ask for less motion. Without properties (none listed,
or the read failed) it's the placeholder photo alone
*/
export function HeroPhoto({ properties }: { properties: HeroProperty[] }) {
  const count = properties.length
  // How many times it has moved on; the slide shown is this, wrapped around the list
  const [step, setStep] = useState(0)
  const [held, setHeld] = useState(false)
  // null until the button is used
  const [pausedByUser, setPausedByUser] = useState<boolean | null>(null)
  const reducedMotion = useReducedMotion()
  const paused = pausedByUser ?? reducedMotion
  const running = count > 1 && !paused && !held

  useEffect(() => {
    if (!running) {
      return
    }

    const timer = setInterval(() => setStep((current) => current + 1), SLIDE_TIME)

    return () => clearInterval(timer)
  }, [running])

  if (count === 0) {
    return (
      <div className={cn(FRAME_CLASS, "bg-muted")}>
        <PropertyImage {...IMAGE_PROPS} alt="" />
      </div>
    )
  }

  const current = step % count
  const next = (current + 1) % count
  // Nothing comes before the first slide
  const previous = step === 0 ? current : (step - 1) % count

  return (
    <div
      className={cn(
        FRAME_CLASS,
        "bg-muted has-[a:focus-visible]:ring-ring/50 has-[a:focus-visible]:ring-3",
      )}
    >
      {/* Only three are on the page: the last stays under the current one, and the next loads unseen */}
      {[...new Set([previous, current, next])].map((slide) => {
        const { id, name, location, rent, image } = properties[slide]
        const isCurrent = slide === current

        return (
          <Link
            key={id}
            href={`/properties/${id}`}
            inert={!isCurrent}
            onPointerEnter={(event) => setHeld(event.pointerType === "mouse")}
            onPointerLeave={() => setHeld(false)}
            onFocus={(event) => setHeld(event.target.matches(":focus-visible"))}
            onBlur={() => setHeld(false)}
            className={cn(
              // Solid, so the slide under it never shows through while its photo loads
              // On its own layer, so the next photo is drawn before its fade starts
              "bg-muted absolute inset-0 outline-none will-change-[opacity]",
              isCurrent && "z-10 transition-opacity duration-1200 ease-in-out",
              slide === next && !isCurrent && "opacity-0",
            )}
          >
            {/* The text below names the property. The first photo is the first screen's largest */}
            <PropertyImage
              {...IMAGE_PROPS}
              fetchPriority={step === 0 && isCurrent ? "high" : "auto"}
              src={image}
              alt=""
            />
            {/* White on a dark fade in both themes, so it reads on any photo */}
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/60 to-transparent p-4 pt-16 text-white">
              <p className="line-clamp-1 font-semibold">{name}</p>
              <p className="line-clamp-1 text-sm text-white/85">{location}</p>
              <p className="mt-1">
                <span className="font-semibold">{formatMoney(rent)}</span>
                <span className="text-sm text-white/85"> / month</span>
              </p>
            </div>
          </Link>
        )
      })}
      {count > 1 && (
        <button
          type="button"
          aria-label={paused ? "Play the property slideshow" : "Pause the property slideshow"}
          onClick={() => setPausedByUser(!paused)}
          className="absolute top-3 right-3 z-20 flex size-8 items-center justify-center rounded-full bg-black/50 text-white outline-none hover:bg-black/70 focus-visible:ring-3 focus-visible:ring-white/70"
        >
          {paused ? (
            <Play className="size-4" aria-hidden="true" />
          ) : (
            <Pause className="size-4" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  )
}

export function HeroPhotoSkeleton() {
  return <div aria-hidden="true" className={cn(FRAME_CLASS, "skeleton")} />
}
