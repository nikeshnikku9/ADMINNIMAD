"use client";

import { useState } from "react";

export default function PasswordForm({ reset = false }) {
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (fields.get("password") !== fields.get("confirm")) return setError("Passwords do not match.");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: reset ? "reset" : "change",
          email: fields.get("email"),
          proof: fields.get("proof"),
          password: fields.get("password"),
          generateCodes: fields.has("generateCodes"),
        }),
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error);
      setResult(data);
    } catch {
      setError("Connection failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit} style={{ minWidth: 0 }}>
        <p className="eyebrow">Nimad Zayka ERP</p>
        {result ? <>
          <h1>Password updated</h1>
          <p>Sign in again with your new password. Recovery codes left: {result.remaining}.</p>
          {result.codes.length > 0 && <>
            <p>Save these single-use recovery codes now. They replace all earlier codes and will only appear once.</p>
            <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{result.codes.join("\n")}</pre>
          </>}
        </> : <>
          <h1>{reset ? "Reset Password" : "Change Password"}</h1>
          {reset && <>
            <p>Enter your account email and one unused code from your saved recovery list.</p>
            <label>Email<input name="email" type="email" autoComplete="username" required /></label>
          </>}
          <label>{reset ? "Recovery code" : "Current password"}
            <input type="password" name="proof" autoComplete={reset ? "one-time-code" : "current-password"} required />
          </label>
          <label>New password (9+ characters)<input type="password" name="password" autoComplete="new-password" minLength={9} maxLength={256} required /></label>
          <label>Confirm password<input type="password" name="confirm" autoComplete="new-password" required /></label>
          {!reset && <label style={{ display: "flex", alignItems: "center" }}>
            <input type="checkbox" name="generateCodes" style={{ width: 18, minHeight: 18 }} /> Replace all recovery codes
          </label>}
          {error && <p role="alert">{error}</p>}
          <button className="gold-btn" disabled={busy}>{busy ? "Saving…" : "Save password"}</button>
        </>}
        <a style={{color:"#facc15"}} href={reset || result ? "/admin/login" : "/admin/dashboard"}>{reset || result ? "Back to login" : "Cancel"}</a>
      </form>
    </main>
  );
}
