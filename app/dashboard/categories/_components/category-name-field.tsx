"use client"

import { blurThenChange, useAppForm } from "@/components/form/app-form"
import { useServerSubmit } from "@/hooks/use-server-submit"
import { NO_AUTOFILL, type FormState } from "@/lib/form"

import {
  CATEGORY_NAME_MAX_LENGTH,
  categorySchema,
  type CategoryField,
} from "../_schemas/category-schema"

/*
The add form's and the rename dialog's name form: checked here with the action's schema, then
sent to `action`. `onSuccess` runs once it's saved
*/
export const useCategoryForm = (
  name: string,
  action: (formData: FormData) => Promise<FormState<CategoryField>>,
  onSuccess: () => void,
) => {
  const server = useServerSubmit(action, onSuccess)
  const form = useAppForm({
    defaultValues: { name },
    validationLogic: blurThenChange,
    validators: { onDynamic: categorySchema },
    listeners: { onChange: ({ fieldApi }) => server.clearError(fieldApi.name) },
    onSubmit: ({ value }) => server.submit(value),
  })

  return { form, server }
}

type CategoryNameFieldProps = {
  form: ReturnType<typeof useCategoryForm>["form"]
  id: string
  errors?: string[]
  placeholder?: string
  inputClassName?: string
}

// The Name field of the add form and the rename dialog, its error under it
export function CategoryNameField({
  form,
  id,
  errors,
  placeholder,
  inputClassName,
}: CategoryNameFieldProps) {
  return (
    <form.AppField name="name">
      {(field) => (
        <field.TextField
          id={id}
          label="Name"
          maxLength={CATEGORY_NAME_MAX_LENGTH}
          placeholder={placeholder}
          className={inputClassName}
          serverErrors={errors}
          {...NO_AUTOFILL}
        />
      )}
    </form.AppField>
  )
}
