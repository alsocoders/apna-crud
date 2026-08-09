import { useMemo } from "react"
import { useApnaPanelPermissions } from "@alsocoder/apna-panel"

import type { ApnaCrudPermissions } from "../types"

function canPerform(
  can: (permission: string) => boolean,
  permission?: string
) {
  return !permission || can(permission)
}

export function useApnaCrudPermissions(permissions?: ApnaCrudPermissions) {
  const { can } = useApnaPanelPermissions()

  return useMemo(
    () => ({
      canList: canPerform(can, permissions?.list),
      canCreate: canPerform(can, permissions?.create),
      canUpdate: canPerform(can, permissions?.update),
      canDelete: canPerform(can, permissions?.delete),
    }),
    [can, permissions?.create, permissions?.delete, permissions?.list, permissions?.update]
  )
}
