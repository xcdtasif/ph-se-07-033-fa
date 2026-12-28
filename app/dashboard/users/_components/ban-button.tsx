"use client"

import { ShieldBan, ShieldCheck } from "lucide-react"
import { useState } from "react"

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
import { useFormAction } from "@/hooks/use-form-action"
import type { UserRole } from "@/lib/types"

import { setUserBannedAction } from "../_actions/user-actions"

type BanButtonProps = {
  userId: string
  role: Exclude<UserRole, "ADMIN">
  isBanned: boolean
}

/*
A table row's icon button with no frame, named by its `aria-label` and `title`; -ml-1 lines the icon
up with the column's heading. Unbanning happens at once.
Banning asks first, since it logs the user out at once and, for a landlord, hides their
properties from tenants.
*/
export function BanButton({ userId, role, isBanned }: BanButtonProps) {
  const [open, setOpen] = useState(false)
  const [, formAction, pending] = useFormAction(
    () => setUserBannedAction(userId, role, !isBanned),
    () => setOpen(false),
  )

  if (isBanned) {
    return (
      <form action={formAction}>
        <Button
          type="submit"
          variant="ghost"
          size="icon-xs"
          aria-label="Unban"
          title="Unban"
          className="-ml-1"
          disabled={pending}
        >
          <ShieldCheck className="size-4" aria-hidden="true" />
        </Button>
      </form>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Ban"
            title="Ban"
            className="text-destructive hover:text-destructive -ml-1"
          />
        }
      >
        <ShieldBan className="size-4" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ban this user?</DialogTitle>
          <DialogDescription>
            {role === "LANDLORD"
              ? "They'll be logged out and their properties hidden until they're unbanned."
              : "They'll be logged out and can't log in until they're unbanned."}
          </DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Banning…" : "Ban user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
