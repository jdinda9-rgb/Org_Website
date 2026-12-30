import { ApiError, json } from "./client";

export interface Preview {
  headers: string[];
  rows: string[][];
  truncated: boolean;
}

export async function getPreview(): Promise<Preview | null> {
  try {
    return await json<Preview>("/api/finance/portfolio/preview");
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export function uploadPortfolio(file: File) {
  const form = new FormData();
  form.append("file", file);
  return json<{ rows: number; columns: number }>("/api/finance/portfolio", { method: "PUT", body: form });
}

export const DOWNLOAD_URL = "/api/finance/portfolio";
