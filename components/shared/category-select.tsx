"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Category } from "@/lib/types"

type CategorySelectProps = {
  id: string
  categories: Category[]
  // null is "no category", which is left out of the URL
  value: string | null
  onValueChange: (categoryId: string | null) => void
}

// The category filter: every category, or all of them
export function CategorySelect({ id, categories, value, onValueChange }: CategorySelectProps) {
  const items = [
    { label: "All categories", value: null },
    ...categories.map((category) => ({ label: category.name, value: category.id })),
  ]

  return (
    <Select id={id} name="categoryId" items={items} value={value} onValueChange={onValueChange}>
      <SelectTrigger className="bg-card w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value ?? "all"} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
