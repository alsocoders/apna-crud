import { useCallback, useMemo, useRef, useState } from "react"
import { apnaToast } from "@alsocoder/apna-toast"
import { useApnaModal } from "@alsocoder/apna-modal"
import { useApnaPanelNavigation, useApnaPanelPermissions } from "@alsocoder/apna-panel"

import { createRestCrud } from "../utils/api"
import type {
  ApnaCrudFormAction,
  ApnaCrudId,
  ApnaCrudListParams,
  ApnaCrudResourceConfig,
  ApnaCrudState,
} from "../types"

export function useApnaCrud<T extends Record<string, unknown>>(
  config: ApnaCrudResourceConfig<T>,
  baseUrl = ""
) {
  const modal = useApnaModal()
  const { can } = useApnaPanelPermissions()
  const { navigate } = useApnaPanelNavigation()
  const [state, setState] = useState<Pick<
    ApnaCrudState<T>,
    "selected" | "formOpen" | "formAction"
  >>({
    selected: null,
    formOpen: false,
    formAction: "create",
  })

  const onErrorRef = useRef(config.onError)
  onErrorRef.current = config.onError

  const assertPermission = useCallback(
    (permission?: string) => {
      if (!permission || can(permission)) return true
      navigate("/forbidden")
      return false
    },
    [can, navigate]
  )

  const api = useMemo(() => {
    if (config.list) {
      return {
        list: config.list,
        create: config.create,
        update: config.update,
        delete: config.delete,
        get: config.get,
      }
    }
    if (config.endpoint) {
      return createRestCrud<T>(baseUrl, config.endpoint)
    }
    throw new Error("ApnaCrud: provide endpoint or CRUD functions")
  }, [
    baseUrl,
    config.create,
    config.delete,
    config.endpoint,
    config.get,
    config.list,
    config.update,
  ])

  const getRowId = useCallback(
    (row: T): ApnaCrudId => {
      if (config.getRowId) return config.getRowId(row)
      const key = config.idKey ?? "id"
      const val = row[key]
      return (val as ApnaCrudId) ?? String(row)
    },
    [config.getRowId, config.idKey]
  )

  const fetchList = useCallback(
    async (params: ApnaCrudListParams) => {
      try {
        return await api.list(params)
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error))
        onErrorRef.current?.(err, "list")
        throw err
      }
    },
    [api]
  )

  const openCreate = useCallback(() => {
    if (!assertPermission(config.permissions?.create)) return
    setState((s) => ({ ...s, formOpen: true, formAction: "create", selected: null }))
  }, [assertPermission, config.permissions?.create])

  const openEdit = useCallback((row: T) => {
    if (!assertPermission(config.permissions?.update)) return
    setState((s) => ({ ...s, formOpen: true, formAction: "edit", selected: row }))
  }, [assertPermission, config.permissions?.update])

  const closeForm = useCallback(() => {
    setState((s) => ({ ...s, formOpen: false, selected: null }))
  }, [])

  const handleCreate = useCallback(
    async (data: Partial<T>) => {
      if (!assertPermission(config.permissions?.create)) return
      if (!api.create) throw new Error("Create not configured")
      const payload = config.transformCreate ? config.transformCreate(data) : data
      const record = await api.create(payload)
      apnaToast.success(`${config.title ?? config.name} created`)
      config.onSuccess?.("create", record)
      return record
    },
    [api, assertPermission, config]
  )

  const handleUpdate = useCallback(
    async (data: Partial<T>, selected?: T | null) => {
      if (!assertPermission(config.permissions?.update)) return
      const recordToUpdate = selected ?? state.selected
      if (!api.update || !recordToUpdate) throw new Error("Update not configured")
      const id = getRowId(recordToUpdate)
      const payload = config.transformUpdate ? config.transformUpdate(data) : data
      const record = await api.update(id, payload)
      apnaToast.success(`${config.title ?? config.name} updated`)
      config.onSuccess?.("update", record)
      return record
    },
    [api, assertPermission, config, state.selected, getRowId]
  )

  const confirmAction = useCallback(
    (options: { title: string; description?: string; confirmLabel?: string }) =>
      new Promise<boolean>((resolve) => {
        modal.confirm({
          title: options.title,
          description: options.description,
          confirmLabel: options.confirmLabel ?? "Confirm",
          variant: "destructive",
          onConfirm: () => resolve(true),
          onCancel: () => resolve(false),
        })
      }),
    [modal]
  )

  const handleDelete = useCallback(
    async (row: T) => {
      if (!assertPermission(config.permissions?.delete)) return
      if (!api.delete) throw new Error("Delete not configured")
      const id = getRowId(row)
      const confirmed = await confirmAction({
        title: "Delete record?",
        description: "This action cannot be undone.",
        confirmLabel: "Delete",
      })
      if (!confirmed) return
      await api.delete(id)
      apnaToast.success("Deleted")
      config.onSuccess?.("delete", row)
    },
    [api, assertPermission, config, getRowId, confirmAction]
  )

  const handleBulkDelete = useCallback(
    async (rows: T[]) => {
      if (!assertPermission(config.permissions?.delete)) return
      if (!api.delete) return
      const confirmed = await confirmAction({
        title: `Delete ${rows.length} records?`,
        confirmLabel: "Delete all",
      })
      if (!confirmed) return
      for (const row of rows) {
        await api.delete!(getRowId(row))
      }
      apnaToast.success(`Deleted ${rows.length} records`)
      config.onSuccess?.("bulkDelete")
    },
    [api, assertPermission, config, getRowId, confirmAction]
  )

  const fetchRecord = useCallback(
    async (id: ApnaCrudId) => {
      if (!api.get) throw new Error("Get not configured")
      try {
        return await api.get(id)
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error))
        onErrorRef.current?.(err, "get")
        throw err
      }
    },
    [api]
  )

  return {
    state,
    fetchList,
    fetchRecord,
    openCreate,
    openEdit,
    closeForm,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleBulkDelete,
    getRowId,
    api,
    config,
  }
}

export type UseApnaCrudReturn<T extends Record<string, unknown>> = ReturnType<
  typeof useApnaCrud<T>
>

export type { ApnaCrudFormAction }
