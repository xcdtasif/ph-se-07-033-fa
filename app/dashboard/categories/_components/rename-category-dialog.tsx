"use client"

import { Pencil } from "lucide-react"
import { useState } from "react"

import { submitWith } from "@/components/form/app-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { Category } from "@/lib/types"

import { renameCategoryAction } from "../_actions/category-actions"
import { CategoryNameField, useCategoryForm } from "./category-name-field"

// A row's Rename icon button: the name in a field, saved on submit
export function RenameCategoryDialog({ category }: { category: Category }) {
  const [open, setOpen] = useState(false)
  const { form, server } = useCategoryForm(
    category.name,
    (formData: FormData) => renameCategoryAction(category.id, formData),
    () => setOpen(false),
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label="Rename" title="Rename" />}
      >
        <Pencil aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form noValidate onSubmit={submitWith(form)} className="grid grid-cols-1 gap-4">
          <DialogHeader>
            <DialogTitle>Rename this category</DialogTitle>
          </DialogHeader>
          <CategoryNameField
            form={form}
            id={`category-name-${category.id}`}
            errors={server.errors?.name}
            // Centred like the dialog's label, as the request and review dialogs' text
            inputClassName="text-center"
          />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={server.pending}>
              {server.pending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
