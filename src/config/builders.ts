import type { ApnaCrudResourceConfig } from "../types"

export function defineCrudResource<T extends Record<string, unknown>>(
  config: ApnaCrudResourceConfig<T>
): ApnaCrudResourceConfig<T> {
  return config
}
