"use client"

import { useRouter } from "next/navigation"

import { useServerSubmit } from "@/hooks/use-server-submit"
import type { FormState } from "@/lib/form"
import { safeRedirectPath } from "@/lib/redirect"

/*
Sends an auth form's values to its server action and, once the user is logged in, goes to the
page in `?redirectTo=` (set by the proxy when it sent them to log in, or by the Log in and Sign up
links) or to the home page. The query is read from `window.location` at submit time so the form
doesn't need `useSearchParams`, which would keep it out of the prerendered page.
*/
export const useAuthSubmit = <Field extends string>(
  action: (formData: FormData) => Promise<FormState<Field>>,
) => {
  const router = useRouter()

  return useServerSubmit(action, () =>
    router.push(safeRedirectPath(new URLSearchParams(window.location.search).get("redirectTo"))),
  )
}
