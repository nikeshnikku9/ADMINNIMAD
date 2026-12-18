"use client";

import PasswordForm from "@/components/PasswordForm";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Lock, LogIn } from "lucide-react";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <AdminLoginForm />
    </Suspense>
  );
}

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const path = searchParams.get("next");
  const next = /^\/admin\/[a-zA-Z0-9_/-]+$/.test(path) ? path : "/admin/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (searchParams.has("forgot")) return <PasswordForm reset />;

  async function login(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed.");
      }

      window.location.href = next;
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={login}>
        <div className="login-mark">
          <Lock size={26} />
        </div>
        <p className="eyebrow">Nimad Zayka ERP</p>
        <h1>Admin Login</h1>
        <p className="login-copy">Sign in with your staff account.</p>

        {error && <div className="message">{error}</div>}

        <label>
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
        </label>
        <label>
          Password
          <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
        </label>

        <button className="gold-btn" disabled={loading}>
          <LogIn size={18} />
          {loading ? "Logging in..." : "Login"}
        </button>
        <a href="/admin/login?forgot=1" style={{ color: "#facc15" }}>Forgot Password?</a>


      </form>
    </main>
  );
}

function LoginFallback() {
  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-mark">
          <Lock size={26} />
        </div>
        <p className="eyebrow">Nimad Zayka ERP</p>
        <h1>Admin Login</h1>
        <p className="login-copy">Loading secure login...</p>
      </div>
    </main>
  );
}
