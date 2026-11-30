"use client"

import { useRef, useState } from "react"

import { blurThenChange, submitWith, useAppForm } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useServerSubmit } from "@/hooks/use-server-submit"

import { createReviewAction } from "../_actions/review-actions"
import { COMMENT_MAX_LENGTH, reviewSchema } from "../_schemas/review-schema"
import { RatingField } from "./rating-field"

type ReviewDialogProps = {
  requestId: string
  propertyName: string
}

// A completed rental's review: a star rating and a comment, sent once
export function ReviewDialog({ requestId, propertyName }: ReviewDialogProps) {
  const [open, setOpen] = useState(false)
  const popupRef = useRef<HTMLDivElement>(null)
  const server = useServerSubmit(
    (formData: FormData) => createReviewAction(requestId, formData),
    () => setOpen(false),
  )

  const form = useAppForm({
    // No star chosen yet: "", which the schema's "Choose a rating" covers
    defaultValues: { rating: "", comment: "" },
    validationLogic: blurThenChange,
    validators: { onDynamic: reviewSchema },
    listeners: { onChange: ({ fieldApi }) => server.clearError(fieldApi.name) },
    onSubmit: ({ value }) => server.submit(value),
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="text-sm" />}>
        Leave review
      </DialogTrigger>
      {/* Focuses the dialog itself, not the first field, so the placeholder shows until a click */}
      <DialogContent ref={popupRef} initialFocus={popupRef} className="grid-cols-1 sm:max-w-md">
        <form noValidate onSubmit={submitWith(form)} className="grid grid-cols-1 gap-4">
          <DialogTitle className="sr-only">{`Review ${propertyName}`}</DialogTitle>

          <form.AppField name="rating">
            {() => <RatingField serverErrors={server.errors?.rating} />}
          </form.AppField>

          <form.AppField name="comment">
            {(field) => (
              <field.TextareaField
                label="Comment"
                rows={5}
                maxLength={COMMENT_MAX_LENGTH}
                placeholder="Tell other tenants about the property and the landlord."
                className="max-h-64 min-h-0 text-center text-sm"
                serverErrors={server.errors?.comment}
              />
            )}
          </form.AppField>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={server.pending}>
              {server.pending ? "Sending…" : "Send review"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
