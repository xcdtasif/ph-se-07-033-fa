import { unstable_rethrow } from "next/navigation"

import { env } from "@/config/env"

type ApiMeta = {
  page: number
  limit: number
  total: number
}

type ApiSuccess<T> = {
  success: true
  statusCode: number
  message: string
  data: T
  meta?: ApiMeta
}

export type ApiFailure = {
  success: false
  // HTTP status from the backend, or 0 when no usable response arrived
  statusCode: number
  message: string
  errorDetails?: unknown
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure

export type ApiFetchOptions = Omit<RequestInit, "body" | "headers"> & {
  headers?: Record<string, string>
  // Sent as JSON
  body?: unknown
}

/*
The backend didn't answer this server. The visitor's own connection is fine (they
reached this page), so the message doesn't ask them to check it.
*/
const UNAVAILABLE_MESSAGE = "Service unavailable, try again later"
const BAD_RESPONSE_MESSAGE = "The server sent an unexpected response. Please try again."

const isApiResponse = (value: unknown): value is ApiResponse<unknown> =>
  typeof value === "object" &&
  value !== null &&
  "success" in value &&
  typeof value.success === "boolean" &&
  "message" in value &&
  typeof value.message === "string"

type ApiRequestResult<T> = {
  result: ApiResponse<T>
  // Raw Set-Cookie headers from the backend, empty when no response arrived
  setCookies: string[]
}

/*
Calls the backend from the server and always resolves to its response envelope.
A network failure or a non-JSON reply becomes an `ApiFailure`, so callers handle
every error the same way: check `success`, show `message`.

`path` is a backend path starting with `/api/`, including any query string.
Use this over `apiFetch` only when the Set-Cookie headers are needed.
*/
export const apiRequest = async <T>(
  path: string,
  { body, headers, ...init }: ApiFetchOptions = {},
): Promise<ApiRequestResult<T>> => {
  let res: Response

  try {
    res = await fetch(`${env.API_URL}${path}`, {
      ...init,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    /*
    Next.js's own signals aren't backend failures, e.g. a prerender that ended
    while this fetch was in flight (HANGING_PROMISE_REJECTION). Let Next.js handle them
    */
    unstable_rethrow(error)

    /*
    Nothing here aborts a fetch, so an abort means Next.js cancelled the render, e.g. the
    browser left or dropped a prefetch. Nobody is waiting for the answer, so it isn't a failure
    */
    if (error instanceof Error && error.name === "AbortError") {
      throw error
    }

    // The real cause (e.g. ECONNREFUSED) for the server log; visitors get the generic message
    console.error(`Backend unreachable: ${init.method ?? "GET"} ${env.API_URL}${path}`, error)

    return {
      result: { success: false, statusCode: 0, message: UNAVAILABLE_MESSAGE },
      setCookies: [],
    }
  }

  const setCookies = res.headers.getSetCookie()
  const json: unknown = await res.json().catch(() => null)

  if (!isApiResponse(json)) {
    return {
      result: { success: false, statusCode: res.status, message: BAD_RESPONSE_MESSAGE },
      setCookies,
    }
  }

  return { result: json as ApiResponse<T>, setCookies }
}

// Same as `apiRequest`, returning only the response envelope
export const apiFetch = async <T>(
  path: string,
  options?: ApiFetchOptions,
): Promise<ApiResponse<T>> => (await apiRequest<T>(path, options)).result
