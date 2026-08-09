import type { ReactNode } from "react"
import type {
  ApnaFormBuilderProps,
  ApnaFormColumns,
  ApnaFormFieldConfig,
} from "@alsocoder/apna-form"
import type { ApnaTableColumn, ApnaTableFetchParams, ApnaTableFetchResult } from "@alsocoder/apna-table"

export type ApnaCrudFormProps<T extends Record<string, unknown> = Record<string, unknown>> =
  Omit<
    ApnaFormBuilderProps<T>,
    "config" | "columns" | "children" | "onSubmit" | "className" | "classNames"
  >

export type ApnaCrudId = string | number

export type ApnaCrudListParams = ApnaTableFetchParams

export type ApnaCrudListResult<T> = ApnaTableFetchResult<T>

export type ApnaCrudEndpoints = {
  list: string
  create?: string
  update?: string
  delete?: string
  get?: string
}

export type ApnaCrudFunctions<T extends Record<string, unknown> = Record<string, unknown>> = {
  list: (params: ApnaCrudListParams) => Promise<ApnaCrudListResult<T>>
  create?: (data: Partial<T>) => Promise<T>
  update?: (id: ApnaCrudId, data: Partial<T>) => Promise<T>
  delete?: (id: ApnaCrudId) => Promise<void>
  get?: (id: ApnaCrudId) => Promise<T>
}

export type ApnaCrudFormMode = "modal" | "drawer" | "page"

export type ApnaCrudFormAction = "create" | "edit"

export type ApnaCrudRoutePaths = {
  create?: string
  edit?: string
}

export type ApnaCrudPermissions = {
  list?: string
  create?: string
  update?: string
  delete?: string
}

export type ApnaCrudOverlaySize = "sm" | "md" | "lg" | "xl"

export type ApnaCrudResourceConfig<
  T extends Record<string, unknown> = Record<string, unknown>,
> = {
  name: string
  title?: string
  endpoint?: string | ApnaCrudEndpoints
  list?: ApnaCrudFunctions<T>["list"]
  create?: ApnaCrudFunctions<T>["create"]
  update?: ApnaCrudFunctions<T>["update"]
  delete?: ApnaCrudFunctions<T>["delete"]
  get?: ApnaCrudFunctions<T>["get"]
  idKey?: keyof T & string
  columns?: ApnaTableColumn<T>[]
  formFields?: ApnaFormFieldConfig[]
  /** Responsive grid columns for ApnaFormBuilder */
  formColumns?: ApnaFormColumns
  /** Props forwarded to ApnaFormBuilder (schema, upload, validation mode, etc.) */
  formProps?: ApnaCrudFormProps<T>
  /** Modal / drawer shell size */
  overlaySize?: ApnaCrudOverlaySize
  permissions?: ApnaCrudPermissions
  /** How create/edit forms are presented: modal, drawer, or route-based page */
  formMode?: ApnaCrudFormMode
  /** Base path for page mode routes (default: `/${name}`) */
  basePath?: string
  /** Optional route segment overrides for page mode */
  routes?: ApnaCrudRoutePaths
  features?: ("export" | "import" | "bulk" | "archive" | "duplicate" | "softDelete")[]
  getRowId?: (row: T) => ApnaCrudId
  transformCreate?: (data: Partial<T>) => Partial<T>
  transformUpdate?: (data: Partial<T>) => Partial<T>
  onSuccess?: (action: string, record?: T) => void
  onError?: (error: Error, action: string) => void
  className?: string
  emptyMessage?: string
}

export type ApnaCrudProps<T extends Record<string, unknown> = Record<string, unknown>> =
  ApnaCrudResourceConfig<T> & {
    children?: ReactNode
  }

export type ApnaCrudState<T> = {
  selected: T | null
  formOpen: boolean
  formAction: ApnaCrudFormAction
}
