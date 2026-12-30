import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import ErrorMessage from "./ErrorMessage";

interface Props {
  title: string;
  submitLabel: string;
  onSubmit: (username: string, password: string) => Promise<void>;
  altText: string;
  altTo: string;
  altLabel: string;
}

export default function AuthForm({ title, submitLabel, onSubmit, altText, altTo, altLabel }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function handle(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSubmit(username, password);
      navigate("/documents");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-sm space-y-4 rounded border bg-white p-6">
      <h1 className="text-xl font-semibold">{title}</h1>
      <form onSubmit={handle} className="space-y-3">
        <input
          className="w-full rounded border px-3 py-2"
          placeholder="Username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          className="w-full rounded border px-3 py-2"
          type="password"
          placeholder="Password"
          autoComplete={submitLabel === "Sign up" ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <ErrorMessage message={error} />
        <button className="w-full rounded bg-gray-900 py-2 text-white disabled:opacity-50" disabled={busy}>
          {busy ? "Please wait..." : submitLabel}
        </button>
      </form>
      <p className="text-sm text-gray-600">
        {altText} <Link className="underline" to={altTo}>{altLabel}</Link>
      </p>
    </div>
  );
}
