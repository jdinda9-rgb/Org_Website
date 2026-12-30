export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function messageFrom(detail: unknown, fallback: string): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string };
    if (first?.msg) return first.msg;
  }
  return fallback;
}

export async function request(path: string, init: RequestInit = {}, opts: { redirectOn401?: boolean } = {}): Promise<Response> {
  const res = await fetch(path, { ...init, credentials: "include" });
  if (!res.ok) {
    if (res.status === 401 && opts.redirectOn401 !== false) {
      if (window.location.pathname !== "/login") window.location.assign("/login");
    }
    let detail: unknown;
    try {
      detail = (await res.json()).detail;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, messageFrom(detail, `Request failed (${res.status})`));
  }
  return res;
}

export async function json<T>(path: string, init: RequestInit = {}, opts: { redirectOn401?: boolean } = {}): Promise<T> {
  return (await request(path, init, opts)).json() as Promise<T>;
}

export function jsonBody(body: unknown): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}
