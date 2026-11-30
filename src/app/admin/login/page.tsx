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

    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setError("The email or password is incorrect.");
        return;
      }

      router.replace("/admin");
    } catch (error) {
      console.error("Admin sign-in request failed.", error);
      setError("Unable to reach the sign-in service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="lagoon-admin-login-page">
      <section className="lagoon-admin-login-card" aria-labelledby="admin-login-title">
        <p className="lagoon-admin-login-kicker">Private area / Portfolio admin</p>
        <h1 id="admin-login-title">Welcome back.</h1>
        <p className="lagoon-admin-login-intro">
          Sign in to manage projects, experiences, and photos. Your admin account keeps the public site safe from drive-by edits.
        </p>

        <form className="lagoon-admin-login-form" onSubmit={submit}>
          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="lagoon-admin-login-note">
          Use the administrator email and password configured for this portfolio.
        </p>
      </section>
    </div>
  );
}
