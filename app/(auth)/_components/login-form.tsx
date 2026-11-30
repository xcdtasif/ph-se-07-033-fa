"use client"

import { blurThenChange, submitWith, useAppForm } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"

import { loginAction } from "../_actions/auth-actions"
import { loginSchema } from "../_schemas/auth-schemas"
import { useAuthSubmit } from "./use-auth-submit"

export function LoginForm() {
  const server = useAuthSubmit(loginAction)

  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    validationLogic: blurThenChange,
    validators: { onDynamic: loginSchema },
    listeners: { onChange: ({ fieldApi }) => server.clearError(fieldApi.name) },
    onSubmit: ({ value }) => server.submit(value),
  })

  return (
    <form noValidate onSubmit={submitWith(form)}>
      <FieldGroup>
        <form.AppField name="email">
          {(field) => (
            <field.TextField
              label="Email"
              type="email"
              autoComplete="email"
              serverErrors={server.errors?.email}
            />
          )}
        </form.AppField>

        <form.AppField name="password">
          {(field) => (
            <field.TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              serverErrors={server.errors?.password}
            />
          )}
        </form.AppField>

        <Button type="submit" disabled={server.pending}>
          {server.pending ? "Logging in…" : "Log in"}
        </Button>
      </FieldGroup>
    </form>
  )
}
