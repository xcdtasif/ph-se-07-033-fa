"use client"

import { useRef, useState } from "react"

import { blurThenChange, submitWith, useAppForm } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useServerSubmit } from "@/hooks/use-server-submit"

import { createRequestAction } from "../_actions/request-actions"
import { MESSAGE_MAX_LENGTH, requestSchema } from "../_schemas/request-schema"

type RequestDialogProps = {
  propertyId: string
  propertyName: string
}

export function RequestDialog({ propertyId, propertyName }: RequestDialogProps) {
  const [open, setOpen] = useState(false)
  const popupRef = useRef<HTMLDivElement>(null)
  const server = useServerSubmit(
    (formData: FormData) => createRequestAction(propertyId, formData),
    () => {
      setOpen(false)
      form.reset()
    },
  )

  const form = useAppForm({
    defaultValues: { message: "" },
    validationLogic: blurThenChange,
    validators: { onDynamic: requestSchema },
    listeners: { onChange: ({ fieldApi }) => server.clearError(fieldApi.name) },
    onSubmit: ({ value }) => server.submit(value),
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" className="text-sm" />}>
        Request to rent
      </DialogTrigger>
      {/* Focuses the dialog itself, not the first field, so the placeholder shows until a click */}
      <DialogContent ref={popupRef} initialFocus={popupRef} className="grid-cols-1 sm:max-w-md">
        <form noValidate onSubmit={submitWith(form)} className="grid grid-cols-1 gap-4">
          {/* Clear of the close button in the corner */}
          <DialogHeader className="px-6">
            <DialogTitle>Request to rent</DialogTitle>
            <DialogDescription>{propertyName}</DialogDescription>
          </DialogHeader>

          <form.AppField name="message">
            {(field) => (
              <field.TextareaField
                label="Message"
                rows={5}
                maxLength={MESSAGE_MAX_LENGTH}
                placeholder="Introduce yourself and your move-in date"
                className="max-h-64 min-h-0 text-sm"
                serverErrors={server.errors?.message}
              />
            )}
          </form.AppField>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={server.pending}>
              {server.pending ? "Sending…" : "Send request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
