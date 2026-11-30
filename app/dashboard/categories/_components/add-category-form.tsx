"use client"

import { submitWith } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"

import { createCategoryAction } from "../_actions/category-actions"
import { CategoryNameField, useCategoryForm } from "./category-name-field"

// Laid out like the profile's edit form; the field empties once the category is added
export function AddCategoryForm() {
  const { form, server } = useCategoryForm("", createCategoryAction, () => form.reset())

  return (
    <form noValidate onSubmit={submitWith(form)}>
      <FieldGroup>
        <CategoryNameField
          form={form}
          id="new-category"
          errors={server.errors?.name}
          placeholder="e.g. Studio"
        />
        <Button type="submit" size="sm" disabled={server.pending} className="self-center text-sm">
          {server.pending ? "Adding…" : "Add category"}
        </Button>
      </FieldGroup>
    </form>
  )
}
