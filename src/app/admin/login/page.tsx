"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const result = await authClient.signIn.email({ email, password });
    if (result.error) {
      setError("The email or password is incorrect.");
      setLoading(false);
      return;
    }
    router.replace("/admin");
  }

  return (
    <div className="container-reading pt-16 md:pt-24">
      <div className="rounded-[16px] border border-border bg-surface p-6 md:p-8">
        <h1 className="text-[27px] font-semibold tracking-[-0.025em]">Administrator login</h1>
        <p className="mt-2 text-sm text-secondary">Sign in to manage the portfolio.</p>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-primary">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-primary">Password</label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none"
            />
          </div>
          {error && <p role="alert" className="text-sm text-[var(--error)]">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-lg bg-accent px-4 text-sm font-medium text-[var(--accent-foreground)] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
