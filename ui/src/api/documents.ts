import { json } from "./client";

export const CATEGORIES = ["identity", "academic", "other"] as const;
export type Category = (typeof CATEGORIES)[number];
export interface DocFile {
  filename: string;
  size: number;
}
export type DocumentList = Record<Category, DocFile[]>;

export const listDocuments = () => json<DocumentList>("/api/documents");

export function uploadDocument(category: Category, file: File) {
  const form = new FormData();
  form.append("category", category);
  form.append("file", file);
  return json<DocFile>("/api/documents", { method: "POST", body: form });
}

export const downloadUrl = (category: Category, filename: string) =>
  `/api/documents/${category}/${encodeURIComponent(filename)}`;
