"use client"

import { Star } from "lucide-react"
import { useState } from "react"

import { useChange, useFieldContext, useShownErrors } from "@/components/form/app-form"
import { FieldError, FieldLegend, FieldSet } from "@/components/ui/field"
import { cn } from "@/lib/utils"

/*
The review form's Rating field: five stars over hidden radio buttons, so the keyboard works like
any radio group (Tab in, arrows to change). Hovering lights the stars up to the one under the
pointer; otherwise they show the chosen rating. Choosing a star counts as leaving the field, so
it's checked at once. On an error the empty stars are outlined in red, like an invalid field.
Centred like the dialog's field labels
*/
export function RatingField({ serverErrors }: { serverErrors?: string[] }) {
  const [hovered, setHovered] = useState(0)
  const field = useFieldContext<string>()
  const change = useChange<string>({ leave: true })
  const errors = useShownErrors(serverErrors)
  const invalid = Boolean(errors)
  const shown = hovered || Number(field.state.value)

  return (
    <FieldSet data-invalid={invalid} className="items-center gap-2">
      <FieldLegend variant="label" className="w-full text-center">
        Rating
      </FieldLegend>
      <div
        className="has-focus-visible:ring-ring/50 flex w-fit rounded-lg has-focus-visible:ring-3"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className="cursor-pointer p-0.5" onMouseEnter={() => setHovered(star)}>
            <input
              type="radio"
              name={field.name}
              value={star}
              checked={field.state.value === String(star)}
              onChange={() => change(String(star))}
              aria-invalid={invalid}
              className="sr-only"
            />
            <Star
              aria-hidden="true"
              className={cn(
                "size-6 transition-colors",
                star <= shown
                  ? "fill-amber-400 text-amber-400"
                  : invalid
                    ? "text-destructive"
                    : "text-muted-foreground/40",
              )}
            />
            <span className="sr-only">{star === 1 ? "1 star" : `${star} stars`}</span>
          </label>
        ))}
      </div>
      <FieldError errors={errors} />
    </FieldSet>
  )
}
