# Changelog

## [0.1.0] - 2026-08-09

### Added

- `ApnaCrud` component — auto list/create/edit/delete from endpoint or CRUD functions
- `useApnaCrud` headless hook with permission-aware open/create/edit/delete actions
- `createRestCrud` REST API helper
- `ApnaCrudPageRoutes` with list/create/edit page modes and `/add` alias for create path
- `ApnaCrudPermissionRoute` — wraps routes with `ApnaPanelPermissionGuard`
- `useApnaCrudPermissions` — `canList`, `canCreate`, `canUpdate`, `canDelete`
- Modal/drawer form via `ApnaFormBuilder` with overlay permission guard
- Delete confirmation via `ApnaConfirmModal`
- Bulk delete with permission check; actions column hidden when no update/delete perm
- Toast feedback via `@alsocoder/apna-toast`

### Fixed

- Table edit/delete actions no longer visible when user lacks permission (was checking key existence, not user perm)
- Unauthorized create/edit navigates to `/forbidden` instead of showing blank form
