import type { ReactNode } from "react"

import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

/*
A column's heading, fixed width and span, and `align: "right"` for a column of amounts. The
columns without a width share what's left equally, so one spanning three gets three shares;
calc() widths are ignored in a fixed-layout table
*/
export type TableColumn = {
  label: string
  width: string | undefined
  span?: number
  align?: "right"
}

/*
A list's table in a bordered card, its header row on the muted fill and its columns fixed by
`columns`. `className` gives its min width, below which it scrolls sideways (see Table). Cells
cut text too long for their column off with "…"
*/
export function TableFrame({
  columns,
  className,
  children,
}: {
  columns: readonly TableColumn[]
  className?: string
  children: ReactNode
}) {
  return (
    <div className="bg-card overflow-hidden rounded-xl border">
      <Table className={cn("table-fixed [&_td]:truncate [&_td]:px-4 [&_th]:px-4", className)}>
        <colgroup>
          {columns.map(({ label, width, span }) => (
            <col key={label} span={span} className={width} />
          ))}
        </colgroup>
        <TableHeader className="bg-muted [&_tr]:hover:bg-transparent">
          <TableRow>
            {columns.map(({ label, span, align }) => (
              <TableHead
                key={label}
                colSpan={span}
                className={align === "right" ? "text-right" : undefined}
              >
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  )
}
