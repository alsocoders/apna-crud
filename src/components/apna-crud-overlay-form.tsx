import { useCallback, useEffect } from "react"
import { ApnaModal, ApnaModalBody, ApnaModalClose, ApnaModalFooter, ApnaModalHeader, useApnaModalDismiss } from "@alsocoder/apna-modal"
import { useApnaPanelNavigation } from "@alsocoder/apna-panel"

import { useApnaCrudPermissions } from "../hooks/use-apna-crud-permissions"
import type { UseApnaCrudReturn } from "../hooks/use-apna-crud"
import type { ApnaCrudFormMode, ApnaCrudResourceConfig } from "../types"
import { ApnaCrudForm, getApnaCrudFormTitle } from "./apna-crud-form"

type ApnaCrudOverlayFormProps<T extends Record<string, unknown>> = {
  formMode: Extract<ApnaCrudFormMode, "modal" | "drawer">
  crud: UseApnaCrudReturn<T>
  config: ApnaCrudResourceConfig<T>
}

function ApnaCrudOverlayFormContent<T extends Record<string, unknown>>({
  crud,
  config,
}: {
  crud: UseApnaCrudReturn<T>
  config: ApnaCrudResourceConfig<T>
}) {
  const dismiss = useApnaModalDismiss()
  const { formFields, title, name, formColumns, formProps } = config

  const defaultValues =
    crud.state.formAction === "edit" && crud.state.selected
      ? (crud.state.selected as Record<string, unknown>)
      : {}

  const formTitle = getApnaCrudFormTitle(crud.state.formAction, title, name)

  return (
    <>
      <ApnaModalHeader title={formTitle} />
      <ApnaModalBody>
        <ApnaCrudForm<T>
          formFields={formFields}
          formColumns={formColumns}
          formProps={formProps}
          defaultValues={defaultValues}
          onCancel={() => dismiss()}
          onSubmit={async (values) => {
            if (crud.state.formAction === "create") {
              await crud.handleCreate(values)
            } else {
              await crud.handleUpdate(values)
            }
            dismiss()
          }}
          footer={
            <ApnaModalFooter>
              <ApnaModalClose asChild>
                <button type="button" className="apna-crud-btn">
                  Cancel
                </button>
              </ApnaModalClose>
              <button type="submit" className="apna-crud-btn apna-crud-btn--primary">
                Save
              </button>
            </ApnaModalFooter>
          }
        />
      </ApnaModalBody>
    </>
  )
}

export function ApnaCrudOverlayForm<T extends Record<string, unknown>>({
  formMode,
  crud,
  config,
}: ApnaCrudOverlayFormProps<T>) {
  const { formFields, permissions } = config
  const { navigate } = useApnaPanelNavigation()
  const access = useApnaCrudPermissions(permissions)

  useEffect(() => {
    if (!crud.state.formOpen) return

    const allowed =
      crud.state.formAction === "create" ? access.canCreate : access.canUpdate

    if (!allowed) {
      crud.closeForm()
      navigate("/forbidden")
    }
  }, [
    access.canCreate,
    access.canUpdate,
    crud,
    crud.state.formAction,
    crud.state.formOpen,
    navigate,
  ])

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        crud.closeForm()
      }
    },
    [crud]
  )

  if (!formFields?.length) return null

  const canOpenForm =
    crud.state.formAction === "create" ? access.canCreate : access.canUpdate
  if (!crud.state.formOpen || !canOpenForm) return null

  const { overlaySize } = config

  return (
    <ApnaModal
      open={crud.state.formOpen}
      onOpenChange={handleOpenChange}
      variant={formMode === "drawer" ? "drawer" : "modal"}
      side={formMode === "drawer" ? "right" : undefined}
      size={overlaySize ?? (formMode === "drawer" ? "lg" : "md")}
    >
      <ApnaCrudOverlayFormContent crud={crud} config={config} />
    </ApnaModal>
  )
}
