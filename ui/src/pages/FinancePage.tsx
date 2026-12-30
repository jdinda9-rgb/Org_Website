import { useCallback, useEffect, useState, type FormEvent } from "react";
import { DOWNLOAD_URL, getPreview, uploadPortfolio, type Preview } from "../api/finance";
import ErrorMessage from "../components/ErrorMessage";

export default function FinancePage() {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setPreview(await getPreview());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load portfolio");
    } finally {
      setLoaded(true);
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
      await uploadPortfolio(file);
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
      <h1 className="text-xl font-semibold">Finance</h1>
      <form onSubmit={upload} className="flex flex-wrap items-center gap-2 rounded border bg-white p-3">
        <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button className="rounded bg-gray-900 px-3 py-1 text-white disabled:opacity-50" disabled={!file || busy}>
          {busy ? "Uploading..." : "Upload CSV"}
        </button>
        {preview && (
          <a className="ml-auto rounded border px-3 py-1 hover:bg-gray-100" href={DOWNLOAD_URL}>Download CSV</a>
        )}
      </form>
      <ErrorMessage message={error} />
      {!loaded ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : !preview ? (
        <p className="text-sm text-gray-500">No portfolio uploaded yet.</p>
      ) : (
        <div className="overflow-x-auto rounded border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                {preview.headers.map((h, i) => (
                  <th key={i} className="px-3 py-2 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.rows.map((r, i) => (
                <tr key={i} className="border-t">
                  {r.map((c, j) => (
                    <td key={j} className="px-3 py-2">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {preview.truncated && <p className="p-2 text-xs text-gray-500">Showing first {preview.rows.length} rows.</p>}
        </div>
      )}
    </>
  );
}
