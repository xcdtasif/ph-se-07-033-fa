"use client"

import { useActionState } from "react"
import { toast } from "sonner"

import type { FormState } from "@/lib/form"

/*
Runs a server action from a form with no fields, such as a Ban or Pay button, through
useActionState: shows its message as a toast and calls `onSuccess` when it succeeds. Returns the
state, the form action and whether it's pending. Forms with fields use TanStack Form and
useServerSubmit instead, so their fields are checked in the browser first
*/
export const useFormAction = <Field extends string>(
  action: (formData: FormData) => Promise<FormState<Field>>,
  onSuccess?: (state: FormState<Field>) => void,
) =>
  useActionState(
    async (_previous: FormState<Field>, formData: FormData) => {
      const state = await action(formData)

      if (state.success) {
        toast.success(state.message)
        onSuccess?.(state)
      } else {
        toast.error(state.message)
      }

      return state
    },
    { success: false, message: "" },
  )
