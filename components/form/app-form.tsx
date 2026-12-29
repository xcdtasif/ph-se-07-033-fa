"use client"

import {
  createFormHook,
  createFormHookContexts,
  revalidateLogic,
  useStore,
} from "@tanstack/react-form"
import type { ComponentProps, FormEvent, ReactNode } from "react"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const contexts = createFormHookContexts()
const { fieldContext, formContext } = contexts

// The field a component inside `form.AppField` is bound to, for a field of its own (the rating)
export const { useFieldContext } = contexts

type FieldErrors = { message?: string }[]

/*
A field's errors show once the user has left it or tried to submit, so nothing turns red while
they're still typing their first go. The form's own Zod check comes first; `serverErrors` are the
ones its server action sent back, until the field is edited. For a field of its own (the rating,
the photos), inside `form.AppField`
*/
export const useShownErrors = (serverErrors?: string[]) => {
  const field = useFieldContext<unknown>()
  const submitted = useStore(field.form.store, (state) => state.submissionAttempts > 0)
  const { errors: own, isBlurred } = field.state.meta
  const errors: FieldErrors = [
    ...(submitted || isBlurred ? (own as FieldErrors) : []),
    ...(serverErrors ?? []).map((message) => ({ message })),
  ]

  return errors.length > 0 ? errors : undefined
}

/*
Edits a field's value. Before the first submit the form checks a field when it's left
(blurThenChange), so one holding an error is checked again on each edit too: a shown error goes
as soon as it's fixed, not when the field is next left. That includes an error not shown yet:
leaving one field checks the whole form, which gives an untouched field its error, and pressing
Enter in it once filled would otherwise submit against that stale error. `leave` counts the edit
as leaving the field, for a choice (a star, a photo) that has no typing in progress
*/
export const useChange = <Value,>({ leave = false } = {}) => {
  const field = useFieldContext<Value>()

  return (value: Value) => {
    field.handleChange(value)

    if (leave) {
      field.handleBlur()
    } else if (field.state.meta.errors.length > 0) {
      void field.validate("blur")
    }
  }
}

type FieldFrameProps = {
  // The control's id; the field's name unless a page shows the form more than once
  id: string
  label: string
  description?: ReactNode
  errors?: FieldErrors
  children: ReactNode
}

// The label, description and errors around a field's control
function FieldFrame({ id, label, description, errors, children }: FieldFrameProps) {
  return (
    <Field data-invalid={Boolean(errors)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {description && <FieldDescription>{description}</FieldDescription>}
      {children}
      <FieldError errors={errors} />
    </Field>
  )
}

type FrameProps = Omit<FieldFrameProps, "id" | "errors" | "children"> & {
  id?: string
  serverErrors?: string[]
}

type ControlProps<Props> = Omit<
  Props,
  "id" | "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "aria-invalid"
>

/*
One labelled text input bound to its TanStack field. `format` rewrites what's typed before it's
stored, e.g. keeping an amount to digits
*/
function TextField({
  id,
  label,
  description,
  serverErrors,
  format,
  ...props
}: FrameProps &
  ControlProps<ComponentProps<typeof Input>> & { format?: (value: string) => string }) {
  const field = useFieldContext<string>()
  const change = useChange<string>()
  const errors = useShownErrors(serverErrors)
  const controlId = id ?? field.name

  return (
    <FieldFrame {...{ id: controlId, label, description, errors }}>
      <Input
        {...props}
        id={controlId}
        name={field.name}
        value={field.state.value}
        onChange={(event) => change(format ? format(event.target.value) : event.target.value)}
        onBlur={field.handleBlur}
        aria-invalid={Boolean(errors)}
      />
    </FieldFrame>
  )
}

// A labelled textarea, like TextField
function TextareaField({
  id,
  label,
  description,
  serverErrors,
  ...props
}: FrameProps & ControlProps<ComponentProps<typeof Textarea>>) {
  const field = useFieldContext<string>()
  const change = useChange<string>()
  const errors = useShownErrors(serverErrors)
  const controlId = id ?? field.name

  return (
    <FieldFrame {...{ id: controlId, label, description, errors }}>
      <Textarea
        {...props}
        id={controlId}
        name={field.name}
        value={field.state.value}
        onChange={(event) => change(event.target.value)}
        onBlur={field.handleBlur}
        aria-invalid={Boolean(errors)}
      />
    </FieldFrame>
  )
}

type Option = { value: string; label: string }

/*
A labelled select. The field's value is the chosen option's value, or "" before one is chosen,
so a schema's "Choose a …" message covers both. A choice counts as leaving the field, so it's
checked at once
*/
function SelectField({
  id,
  label,
  description,
  serverErrors,
  options,
  placeholder,
}: FrameProps & { options: Option[]; placeholder: string }) {
  const field = useFieldContext<string>()
  const errors = useShownErrors(serverErrors)
  const controlId = id ?? field.name

  return (
    <FieldFrame {...{ id: controlId, label, description, errors }}>
      <Select
        id={controlId}
        name={field.name}
        items={options}
        value={field.state.value || null}
        onValueChange={(value) => {
          field.handleChange(value ?? "")
          field.handleBlur()
        }}
        onOpenChange={(open) => !open && field.handleBlur()}
      >
        <SelectTrigger className="w-full" aria-invalid={Boolean(errors)}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldFrame>
  )
}

// A labelled choice of options as cards side by side, each a radio button
function RadioCardsField({
  label,
  serverErrors,
  options,
}: Omit<FrameProps, "id" | "description"> & { options: Option[] }) {
  const field = useFieldContext<string>()
  const errors = useShownErrors(serverErrors)

  return (
    <FieldSet data-invalid={Boolean(errors)}>
      <FieldLegend variant="label">{label}</FieldLegend>
      <RadioGroup
        name={field.name}
        className="grid-cols-2"
        value={field.state.value}
        onValueChange={(value) => {
          field.handleChange(String(value))
          field.handleBlur()
        }}
      >
        {options.map((option) => (
          <FieldLabel key={option.value} htmlFor={`${field.name}-${option.value}`}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{option.label}</FieldTitle>
              </FieldContent>
              <RadioGroupItem
                id={`${field.name}-${option.value}`}
                value={option.value}
                aria-invalid={Boolean(errors)}
              />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
      <FieldError errors={errors} />
    </FieldSet>
  )
}

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, TextareaField, SelectField, RadioCardsField },
  formComponents: {},
})

// A <form>'s onSubmit that runs the TanStack form's own submit (its check, then its onSubmit)
export const submitWith =
  (form: { handleSubmit: () => Promise<unknown> }) => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void form.handleSubmit()
  }

// Checks a field when the user leaves it, then, after the first submit, on every change
export const blurThenChange = revalidateLogic({ mode: "blur", modeAfterSubmission: "change" })
