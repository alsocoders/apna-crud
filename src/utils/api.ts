import type { ApnaCrudEndpoints, ApnaCrudListParams, ApnaCrudListResult } from "../types"

export async function fetchJson<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, options)
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function buildEndpointUrl(
  base: string,
  endpoint: string | ApnaCrudEndpoints,
  id?: string | number
): string {
  if (typeof endpoint === "string") {
    const root = endpoint.startsWith("http") ? endpoint : `${base}${endpoint}`
    return id != null ? `${root}/${id}` : root
  }
  const path = id != null ? endpoint.update?.replace(":id", String(id)) ?? `${endpoint.list}/${id}` : endpoint.list
  return path.startsWith("http") ? path : `${base}${path}`
}

export function createRestCrud<T extends Record<string, unknown>>(
  baseUrl: string,
  endpoint: string | ApnaCrudEndpoints
) {
  const listUrl = buildEndpointUrl(baseUrl, endpoint)

  return {
    async list(params: ApnaCrudListParams): Promise<ApnaCrudListResult<T>> {
      const qs = new URLSearchParams()
      qs.set("page", String(params.page))
      qs.set("pageSize", String(params.pageSize))
      for (const [key, val] of Object.entries(params.filters)) {
        if (val) qs.set(key, val)
      }
      if (params.sort.length) {
        qs.set("sort", params.sort.map((s) => `${s.field}:${s.direction}`).join(","))
      }
      const data = await fetchJson<{ items?: T[]; total?: number }>(
        `${listUrl}?${qs}`,
        { signal: params.signal }
      )
      return {
        items: data.items ?? (Array.isArray(data) ? data : []),
        total: data.total ?? (data.items?.length ?? 0),
      }
    },
    async create(payload: Partial<T>): Promise<T> {
      const url =
        typeof endpoint === "object" && endpoint.create
          ? buildEndpointUrl(baseUrl, endpoint.create)
          : listUrl
      return fetchJson<T>(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    },
    async update(id: string | number, payload: Partial<T>): Promise<T> {
      const url = buildEndpointUrl(baseUrl, endpoint, id)
      return fetchJson<T>(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    },
    async delete(id: string | number): Promise<void> {
      const url = buildEndpointUrl(baseUrl, endpoint, id)
      await fetchJson<void>(url, { method: "DELETE" })
    },
    async get(id: string | number): Promise<T> {
      const url = buildEndpointUrl(baseUrl, endpoint, id)
      return fetchJson<T>(url)
    },
  }
}
