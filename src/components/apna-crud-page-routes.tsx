import { useEffect, useState } from "react"
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom"

import type { UseApnaCrudReturn } from "../hooks/use-apna-crud"
import type { ApnaCrudFormAction, ApnaCrudResourceConfig } from "../types"
import { ApnaCrudForm, getApnaCrudFormTitle } from "./apna-crud-form"
import { ApnaCrudPermissionRoute } from "./apna-crud-permission-route"
import { ApnaCrudTable } from "./apna-crud-table"
import { cn } from "../utils/cn"

type ApnaCrudPageRoutesProps<T extends Record<string, unknown>> = {
  crud: UseApnaCrudReturn<T>
  config: ApnaCrudResourceConfig<T>
  className?: string
}

function resolveBasePath<T extends Record<string, unknown>>(config: ApnaCrudResourceConfig<T>) {
  return config.basePath ?? `/${config.name}`
}

function resolveCreatePaths(createPath: string) {
  if (createPath === "create") return ["create", "add"]
  return [createPath]
}

function ApnaCrudFormPage<T extends Record<string, unknown>>({
  crud,
  config,
  formAction,
}: {
  crud: UseApnaCrudReturn<T>
  config: ApnaCrudResourceConfig<T>
  formAction: ApnaCrudFormAction
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const params = useParams()
  const { formFields, title, name, formColumns, formProps } = config

  const [record, setRecord] = useState<T | null>(
    formAction === "edit" ? ((location.state as { record?: T } | null)?.record ?? null) : null
  )
  const [loading, setLoading] = useState(formAction === "edit" && !record)
  const [loadError, setLoadError] = useState<string | null>(null)

  const basePath = resolveBasePath(config)
  const recordId = params.id

  useEffect(() => {
    if (formAction !== "edit" || record || !recordId) return

    let cancelled = false

    void (async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const fetched = await crud.fetchRecord(recordId)
        if (!cancelled) {
          setRecord(fetched)
        }
      } catch {
        if (!cancelled) {
          setLoadError("Could not load this record. Go back and open it from the list.")
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [crud, formAction, record, recordId])

  const goBack = () => {
    navigate(basePath)
  }

  if (!formFields?.length) {
    return null
  }

  if (loading) {
    return (
      <div className="apna-crud-page">
        <p className="apna-crud-page-message">Loading...</p>
      </div>
    )
  }

  if (formAction === "edit" && !record) {
    return (
      <div className="apna-crud-page">
        <button type="button" className="apna-crud-page-back" onClick={goBack}>
          Back to list
        </button>
        <p className="apna-crud-page-message apna-crud-page-message--error">
          {loadError ?? "Record not found."}
        </p>
      </div>
    )
  }

  const formTitle = getApnaCrudFormTitle(formAction, title, name)

  return (
    <div className="apna-crud-page">
      <button type="button" className="apna-crud-page-back" onClick={goBack}>
        Back to list
      </button>
      <div className="apna-crud-page-card">
        <h2 className="apna-crud-page-title">{formTitle}</h2>
        <ApnaCrudForm<T>
          formFields={formFields}
          formColumns={formColumns}
          formProps={formProps}
          defaultValues={
            formAction === "edit" && record
              ? (record as Record<string, unknown>)
              : {}
          }
          onCancel={goBack}
          onSubmit={async (values) => {
            if (formAction === "create") {
              await crud.handleCreate(values)
            } else {
              await crud.handleUpdate(values, record)
            }
            navigate(basePath)
          }}
        />
      </div>
    </div>
  )
}

export function ApnaCrudPageRoutes<T extends Record<string, unknown>>({
  crud,
  config,
  className,
}: ApnaCrudPageRoutesProps<T>) {
  const navigate = useNavigate()
  const createPath = config.routes?.create ?? "create"
  const createPaths = resolveCreatePaths(createPath)
  const editPath = config.routes?.edit ?? ":id/edit"

  const navigateToCreate = () => {
    navigate(createPath, { relative: "route" })
  }

  const navigateToEdit = (row: T) => {
    const id = crud.getRowId(row)
    const editRoute = editPath.replace(":id", encodeURIComponent(String(id)))
    navigate(editRoute, { relative: "route", state: { record: row } })
  }

  return (
    <div className={cn("apna-crud", className)} data-resource={config.name}>
      <Routes>
        <Route
          index
          element={
            <ApnaCrudPermissionRoute permission={config.permissions?.list}>
              <ApnaCrudTable<T>
                crud={crud}
                config={config}
                onCreate={navigateToCreate}
                onEdit={navigateToEdit}
              />
            </ApnaCrudPermissionRoute>
          }
        />
        {createPaths.map((path) => (
          <Route
            key={path}
            path={path}
            element={
              <ApnaCrudPermissionRoute permission={config.permissions?.create}>
                <ApnaCrudFormPage crud={crud} config={config} formAction="create" />
              </ApnaCrudPermissionRoute>
            }
          />
        ))}
        <Route
          path={editPath}
          element={
            <ApnaCrudPermissionRoute permission={config.permissions?.update}>
              <ApnaCrudFormPage crud={crud} config={config} formAction="edit" />
            </ApnaCrudPermissionRoute>
          }
        />
        <Route path="*" element={<Navigate to="/forbidden" replace />} />
      </Routes>
    </div>
  )
}

export { resolveBasePath as getApnaCrudBasePath }
