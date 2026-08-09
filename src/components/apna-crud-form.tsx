import type { ReactNode } from "react"
import { ApnaFormBuilder } from "@alsocoder/apna-form"
import type { ApnaFormColumns, ApnaFormFieldConfig } from "@alsocoder/apna-form"

import type { ApnaCrudFormAction, ApnaCrudFormProps } from "../types"
import { cn } from "../utils/cn"

type ApnaCrudFormComponentProps<T extends Record<string, unknown>> = {
  formFields: ApnaFormFieldConfig[]
  formColumns?: ApnaFormColumns
  formProps?: ApnaCrudFormProps<T>
  defaultValues?: Record<string, unknown>
  onSubmit: (values: Partial<T>) => Promise<void>
  onCancel: () => void
  footer?: ReactNode
  className?: string
}

export function ApnaCrudForm<T extends Record<string, unknown>>({
  formFields,
  formColumns,
  formProps,
  defaultValues = {},
  onSubmit,
  onCancel,
  footer,
  className,
}: ApnaCrudFormComponentProps<T>) {
  const defaultFooter = (
    <div className="apna-crud-form-actions">
      <button type="button" className="apna-crud-btn" onClick={onCancel}>
        Cancel
      </button>
      <button type="submit" className="apna-crud-btn apna-crud-btn--primary">
        Save
      </button>
    </div>
  )

  return (
    <ApnaFormBuilder
      className={cn("apna-crud-form", className)}
      config={formFields}
      columns={formColumns}
      defaultValues={defaultValues}
      {...formProps}
      onSubmit={async (values) => {
        await onSubmit(values as Partial<T>)
      }}
    >
      {footer ?? defaultFooter}
    </ApnaFormBuilder>
  )
}

export function getApnaCrudFormTitle(
  formAction: ApnaCrudFormAction,
  title: string | undefined,
  name: string
) {
  return formAction === "create" ? `Create ${title ?? name}` : `Edit ${title ?? name}`
}
