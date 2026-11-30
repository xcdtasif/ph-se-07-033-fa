"use client"

import { blurThenChange, submitWith, useAppForm } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"

import { signupAction } from "../_actions/auth-actions"
import { signupSchema } from "../_schemas/auth-schemas"
import { useAuthSubmit } from "./use-auth-submit"

const ROLES = [
  { value: "TENANT", label: "Tenant" },
  { value: "LANDLORD", label: "Landlord" },
]

export function SignupForm() {
  const server = useAuthSubmit(signupAction)

  const form = useAppForm({
    defaultValues: { name: "", email: "", password: "", role: "TENANT" },
    validationLogic: blurThenChange,
    validators: { onDynamic: signupSchema },
    listeners: { onChange: ({ fieldApi }) => server.clearError(fieldApi.name) },
    onSubmit: ({ value }) => server.submit(value),
  })

  return (
    <form noValidate onSubmit={submitWith(form)}>
      <FieldGroup>
        <form.AppField name="name">
          {(field) => (
            <field.TextField label="Name" autoComplete="name" serverErrors={server.errors?.name} />
          )}
        </form.AppField>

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
              autoComplete="new-password"
              serverErrors={server.errors?.password}
            />
          )}
        </form.AppField>

        <form.AppField name="role">
          {(field) => (
            <field.RadioCardsField
              label="Role"
              options={ROLES}
              serverErrors={server.errors?.role}
            />
          )}
        </form.AppField>

        <Button type="submit" disabled={server.pending}>
          {server.pending ? "Signing up…" : "Sign up"}
        </Button>
      </FieldGroup>
    </form>
  )
}
