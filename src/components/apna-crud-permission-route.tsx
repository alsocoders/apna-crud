import type { ReactNode } from "react"
import { ApnaPanelForbidden, ApnaPanelPermissionGuard } from "@alsocoder/apna-panel"

type ApnaCrudPermissionRouteProps = {
  permission?: string
  children: ReactNode
  redirectTo?: string
}

export function ApnaCrudPermissionRoute({
  permission,
  children,
  redirectTo = "/forbidden",
}: ApnaCrudPermissionRouteProps) {
  if (!permission) return children

  return (
    <ApnaPanelPermissionGuard
      permissions={permission}
      redirectTo={redirectTo}
      fallback={<ApnaPanelForbidden />}
    >
      {children}
    </ApnaPanelPermissionGuard>
  )
}
