"use client";

import { useState } from "react";

/** Asks for an address and emails that subscriber their own unsubscribe link. */
export default function UnsubscribeRequest() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("busy");
    const res = await fetch("/api/zichronyonatan/unsubscribe/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setState("sent");
    } else {
      setState("idle");
      setError(data.error || "Something went wrong — please try again.");
    }
  }

  if (state === "sent") {
    return (
      <p className="zy-notice">
        If <strong>{email}</strong> is on the mailing list, we&apos;ve sent it an email with an
        unsubscribe link. Click the link in that email to finish.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="zy-upload-form">
      <p className="zy-form-hint">
        Enter the address you get the weekly Dvar Torah at, and we&apos;ll email it a link to
        unsubscribe.
      </p>
      {error && <p className="zy-form-error">{error}</p>}
      <label className="zy-field">
        <span>Email address</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </label>
      <button className="zy-button" type="submit" disabled={state === "busy"}>
        {state === "busy" ? "Sending…" : "Email me an unsubscribe link"}
      </button>
    </form>
  );
}
