"use client"

import { blurThenChange, submitWith, useAppForm } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import { useServerSubmit } from "@/hooks/use-server-submit"
import { NO_AUTOFILL } from "@/lib/form"

import { updateProfileAction } from "../_actions/profile-actions"
import { profileSchema } from "../_schemas/profile-schema"

export function ProfileForm({ name }: { name: string }) {
  const server = useServerSubmit(updateProfileAction)

  const form = useAppForm({
    defaultValues: { name },
    validationLogic: blurThenChange,
    validators: { onDynamic: profileSchema },
    listeners: { onChange: ({ fieldApi }) => server.clearError(fieldApi.name) },
    onSubmit: ({ value }) => server.submit(value),
  })

  return (
    <form noValidate onSubmit={submitWith(form)}>
      <FieldGroup>
        <form.AppField name="name">
          {(field) => (
            <field.TextField label="Name" serverErrors={server.errors?.name} {...NO_AUTOFILL} />
          )}
        </form.AppField>

        <Button type="submit" size="sm" disabled={server.pending} className="self-center text-sm">
          {server.pending ? "Saving…" : "Save changes"}
        </Button>
      </FieldGroup>
    </form>
  )
}
