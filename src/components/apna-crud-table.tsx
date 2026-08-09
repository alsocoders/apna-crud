import { useMemo } from "react"
import { ApnaTable, type ApnaTableColumn } from "@alsocoder/apna-table"
import { Can } from "@alsocoder/apna-panel"

import { useApnaCrudPermissions } from "../hooks/use-apna-crud-permissions"
import type { UseApnaCrudReturn } from "../hooks/use-apna-crud"
import type { ApnaCrudResourceConfig } from "../types"

type ApnaCrudTableProps<T extends Record<string, unknown>> = {
  crud: UseApnaCrudReturn<T>
  config: ApnaCrudResourceConfig<T>
  onCreate?: () => void
  onEdit?: (row: T) => void
}

function defaultColumns<T extends Record<string, unknown>>(
  idKey: string
): ApnaTableColumn<T>[] {
  return [{ id: idKey, header: "ID", accessorKey: idKey as keyof T & string }]
}

export function ApnaCrudTable<T extends Record<string, unknown>>({
  crud,
  config,
  onCreate,
  onEdit,
}: ApnaCrudTableProps<T>) {
  const {
    name,
    title,
    columns,
    permissions,
    features,
    emptyMessage,
    idKey,
    create,
    delete: deleteFn,
    endpoint,
  } = config

  const tableColumns = useMemo(() => {
    if (columns?.length) return columns
    return defaultColumns<T>(idKey ?? "id")
  }, [columns, idKey])

  const showCreate = Boolean(create || endpoint)
  const showDelete = Boolean(deleteFn || endpoint)
  const access = useApnaCrudPermissions(permissions)

  const handleCreate = onCreate ?? crud.openCreate
  const handleEdit = onEdit ?? crud.openEdit

  const rowActions = useMemo(
    () => ({
      show: access.canUpdate || access.canDelete,
      items: (row: T) => [
        {
          key: "edit",
          label: "Edit",
          onAction: () => handleEdit(row),
          hidden: !access.canUpdate,
        },
        {
          key: "delete",
          label: "Delete",
          destructive: true,
          onAction: () => crud.handleDelete(row),
          hidden: !access.canDelete,
        },
      ],
    }),
    [access.canDelete, access.canUpdate, crud, handleEdit]
  )

  const headerActions = useMemo(() => {
    if (!showCreate) return null

    return (
      <Can permission={permissions?.create}>
        <button
          type="button"
          className="apna-table-toolbar-button apna-table-toolbar-button--primary"
          onClick={handleCreate}
        >
          Create
        </button>
      </Can>
    )
  }, [handleCreate, permissions?.create, showCreate])

  return (
    <ApnaTable<T>
      mode="server"
      title={title ?? name}
      columns={tableColumns}
      fetchData={crud.fetchList}
      rowKey={(row) => String(crud.getRowId(row))}
      emptyMessage={emptyMessage ?? "No records found"}
      headerActions={headerActions}
      selectable={features?.includes("bulk") && access.canDelete}
      bulkActions={
        features?.includes("bulk") && showDelete && access.canDelete
          ? [
              {
                key: "delete",
                label: "Delete selected",
                destructive: true,
                onAction: (rows) => crud.handleBulkDelete(rows),
              },
            ]
          : undefined
      }
      actions={rowActions}
    />
  )
}
