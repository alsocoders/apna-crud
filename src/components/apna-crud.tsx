import { useMemo } from "react"

import { useApnaCrud } from "../hooks/use-apna-crud"
import type { ApnaCrudProps } from "../types"
import { cn } from "../utils/cn"
import { ApnaCrudOverlayForm } from "./apna-crud-overlay-form"
import { ApnaCrudPageRoutes } from "./apna-crud-page-routes"
import { ApnaCrudTable } from "./apna-crud-table"

export function ApnaCrud<T extends Record<string, unknown>>({
  name,
  title,
  columns,
  formFields,
  formColumns,
  formProps,
  overlaySize,
  permissions,
  formMode = "modal",
  basePath,
  routes,
  features,
  className,
  emptyMessage,
  baseUrl,
  list,
  create,
  update,
  delete: deleteFn,
  get,
  endpoint,
  idKey,
  getRowId,
  transformCreate,
  transformUpdate,
  onSuccess,
  onError,
}: ApnaCrudProps<T> & { baseUrl?: string }) {
  const crudConfig = useMemo(
    () => ({
      name,
      title,
      columns,
      formFields,
      formColumns,
      formProps,
      overlaySize,
      permissions,
      formMode,
      basePath,
      routes,
      features,
      list,
      create,
      update,
      delete: deleteFn,
      get,
      endpoint,
      idKey,
      getRowId,
      transformCreate,
      transformUpdate,
      onSuccess,
      onError,
    }),
    [
      name,
      title,
      columns,
      formFields,
      formColumns,
      formProps,
      overlaySize,
      permissions,
      formMode,
      basePath,
      routes,
      features,
      list,
      create,
      update,
      deleteFn,
      get,
      endpoint,
      idKey,
      getRowId,
      transformCreate,
      transformUpdate,
      onSuccess,
      onError,
    ]
  )

  const crud = useApnaCrud<T>(crudConfig, baseUrl)

  if (formMode === "page") {
    return <ApnaCrudPageRoutes crud={crud} config={crudConfig} className={className} />
  }

  const showOverlayForm =
    (formMode === "modal" || formMode === "drawer") && Boolean(formFields?.length)

  return (
    <div className={cn("apna-crud", className)} data-resource={name}>
      <ApnaCrudTable crud={crud} config={crudConfig} />
      {showOverlayForm ? (
        <ApnaCrudOverlayForm formMode={formMode} crud={crud} config={crudConfig} />
      ) : null}
    </div>
  )
}
