import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CATEGORIES, downloadUrl, listDocuments, uploadDocument, type Category, type DocumentList } from "../api/documents";
import ErrorMessage from "../components/ErrorMessage";

export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocumentList | null>(null);
  const [category, setCategory] = useState<Category>("identity");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setDocs(await listDocuments());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load documents");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return;
    const form = e.currentTarget;
    setError(null);
    setBusy(true);
    try {
      await uploadDocument(category, file);
      setFile(null);
      form.reset();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="text-xl font-semibold">Documents</h1>
      <form onSubmit={upload} className="flex flex-wrap items-center gap-2 rounded border bg-white p-3">
        <select className="rounded border px-2 py-1" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input type="file" accept=".pdf,.png,.jpg,.jpeg,.docx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button className="rounded bg-gray-900 px-3 py-1 text-white disabled:opacity-50" disabled={!file || busy}>
          {busy ? "Uploading..." : "Upload"}
        </button>
      </form>
      <ErrorMessage message={error} />
      {CATEGORIES.map((c) => (
        <section key={c} className="rounded border bg-white p-3">
          <h2 className="mb-2 font-medium capitalize">{c}</h2>
          {!docs ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : docs[c].length === 0 ? (
            <p className="text-sm text-gray-500">No documents.</p>
          ) : (
            <ul className="space-y-1">
              {docs[c].map((d) => (
                <li key={d.filename} className="flex justify-between text-sm">
                  <a className="text-blue-700 underline" href={downloadUrl(c, d.filename)}>{d.filename}</a>
                  <span className="text-gray-500">{(d.size / 1024).toFixed(1)} KB</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}
