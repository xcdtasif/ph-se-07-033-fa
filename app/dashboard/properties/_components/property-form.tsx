"use client"

import { useStore } from "@tanstack/react-form"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import {
  blurThenChange,
  submitWith,
  useAppForm,
  useChange,
  useFieldContext,
  useShownErrors,
} from "@/components/form/app-form"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { useServerSubmit } from "@/hooks/use-server-submit"
import { toAmountDigits } from "@/lib/amount"
import { NO_AUTOFILL, type FormState } from "@/lib/form"
import type { Category, Property } from "@/lib/types"
import { uploadFiles } from "@/lib/uploadthing"

import {
  DESCRIPTION_MAX_LENGTH,
  propertyFormSchema,
  type PropertyField,
} from "../_schemas/property-schema"
import { PhotoPicker, type Photo } from "./photo-picker"

type PropertyFormProps = {
  categories: Category[]
  // The property being edited; none for a new one
  property?: Property
  action: (formData: FormData) => Promise<FormState<PropertyField>>
  submitLabel: string
}

// Uploads the picked files and gives the photos with each file replaced by its uploaded URL
const uploadPhotos = async (photos: Photo[]) => {
  const files = photos.flatMap(({ file }) => (file ? [file] : []))

  if (files.length === 0) {
    return photos
  }

  const uploaded = await uploadFiles("propertyImage", { files })
  const urls = new Map(uploaded.map((result, index) => [files[index], result.ufsUrl]))

  return photos.map((photo) => {
    const url = photo.file && urls.get(photo.file)

    if (!url) return photo

    URL.revokeObjectURL(photo.url)

    return { url }
  })
}

/*
The Images field: the photo picker, a legend rather than a label so only the Add image box opens
the file picker. Adding, removing or reordering a photo counts as leaving the field
*/
function ImagesField({ serverErrors }: { serverErrors?: string[] }) {
  const field = useFieldContext<Photo[]>()
  const change = useChange<Photo[]>({ leave: true })
  const errors = useShownErrors(serverErrors)

  return (
    <FieldSet data-invalid={Boolean(errors)} className="gap-2">
      <FieldLegend variant="label">Images</FieldLegend>
      <FieldDescription>Max 2 MB, 3:2, WebP/PNG/JPG</FieldDescription>
      <PhotoPicker
        photos={field.state.value}
        // Applied to the field's latest photos, as a pick may finish after another change
        onChange={(update) => change(update(field.form.getFieldValue(field.name) as Photo[]))}
        invalid={Boolean(errors)}
      />
      <FieldError errors={errors} />
    </FieldSet>
  )
}

/*
Every field of a property, photos last. The form checks every field here first, with the
action's rules, so nothing uploads for a form the backend would reject; then it uploads the new
photos, then saves. Uploaded photos replace their previews, so a retry after a failed save
doesn't upload them again.
*/
export function PropertyForm({ categories, property, action, submitLabel }: PropertyFormProps) {
  const router = useRouter()
  const server = useServerSubmit(action, () => router.push("/dashboard/properties"))
  const [uploading, setUploading] = useState(false)

  const form = useAppForm({
    defaultValues: {
      name: property?.name ?? "",
      categoryId: property?.categoryId ?? "",
      location: property?.location ?? "",
      rent: toAmountDigits(property?.rent ?? ""),
      deposit: toAmountDigits(property?.deposit ?? ""),
      description: property?.description ?? "",
      images: property?.images.map((url): Photo => ({ url })) ?? [],
    },
    validationLogic: blurThenChange,
    validators: { onDynamic: propertyFormSchema },
    listeners: { onChange: ({ fieldApi }) => server.clearError(fieldApi.name) },
    onSubmit: async ({ value: { images, ...fields } }) => {
      let photos = images

      setUploading(true)

      try {
        photos = await uploadPhotos(images)
        form.setFieldValue("images", photos, { dontUpdateMeta: true })
      } catch {
        toast.error("Couldn't upload the images, please try again")

        return
      } finally {
        setUploading(false)
      }

      await server.submit({ ...fields, images: photos.map(({ url }) => url) })
    },
  })

  const submitting = useStore(form.store, (state) => state.isSubmitting)

  return (
    <form noValidate onSubmit={submitWith(form)}>
      <FieldGroup>
        <form.AppField name="name">
          {(field) => (
            <field.TextField
              label="Name"
              placeholder="Sunny 2-bed apartment in Dhanmondi"
              serverErrors={server.errors?.name}
              {...NO_AUTOFILL}
            />
          )}
        </form.AppField>

        <form.AppField name="categoryId">
          {(field) => (
            <field.SelectField
              label="Category"
              placeholder="Choose a category"
              options={categories.map(({ id, name }) => ({ value: id, label: name }))}
              serverErrors={server.errors?.categoryId}
            />
          )}
        </form.AppField>

        <form.AppField name="location">
          {(field) => (
            <field.TextField
              label="Location"
              placeholder="Dhanmondi, Dhaka"
              serverErrors={server.errors?.location}
              {...NO_AUTOFILL}
            />
          )}
        </form.AppField>

        {/* Digits only, whole taka and at most 9,99,999, like the rent filter */}
        <form.AppField name="rent">
          {(field) => (
            <field.TextField
              label="Rent (BDT)"
              inputMode="numeric"
              placeholder="28000"
              format={toAmountDigits}
              serverErrors={server.errors?.rent}
              {...NO_AUTOFILL}
            />
          )}
        </form.AppField>

        <form.AppField name="deposit">
          {(field) => (
            <field.TextField
              label="Deposit (BDT)"
              inputMode="numeric"
              placeholder="56000"
              format={toAmountDigits}
              serverErrors={server.errors?.deposit}
              {...NO_AUTOFILL}
            />
          )}
        </form.AppField>

        <form.AppField name="description">
          {(field) => (
            <field.TextareaField
              label="Description"
              rows={5}
              maxLength={DESCRIPTION_MAX_LENGTH}
              placeholder="Describe the rooms, the building and what's nearby."
              // The labels' size; the textarea is larger on small screens otherwise
              className="text-sm"
              serverErrors={server.errors?.description}
            />
          )}
        </form.AppField>

        <form.AppField name="images">
          {() => <ImagesField serverErrors={server.errors?.images} />}
        </form.AppField>

        <div className="flex justify-center gap-2">
          <Link
            href="/dashboard/properties"
            className={buttonVariants({ variant: "outline", size: "sm", className: "text-sm" })}
          >
            Cancel
          </Link>
          <Button type="submit" size="sm" disabled={submitting} className="text-sm">
            {uploading ? "Uploading images…" : submitting ? "Saving…" : submitLabel}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
