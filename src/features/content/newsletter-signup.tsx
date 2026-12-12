"use client";

import { useId, useState, type FormEvent } from "react";
import { AuthApiError, postPublic } from "@/features/auth/api/auth.api";
import { recaptchaHeaders } from "@/lib/recaptcha";

type State = "idle" | "sending" | "sent" | "error";

/** Newsletter signup with double opt-in: the visitor must confirm from their inbox. */
export function NewsletterSignup() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      await postPublic<unknown>(
        "/newsletter/subscribe",
        { email: email.trim() },
        await recaptchaHeaders("newsletter"),
      );
      setState("sent");
      setMessage(
        "Thanks! Check your inbox and confirm your email to finish subscribing.",
      );
      setEmail("");
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof AuthApiError
          ? error.message
          : "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <form onSubmit={onSubmit} aria-labelledby={`${id}-title`} noValidate>
      <h3 id={`${id}-title`}>Newsletter</h3>
      <p style={{ marginBottom: 12 }}>
        Tips for business owners and bookkeepers, once in a while.
      </p>
      <label
        htmlFor={`${id}-email`}
        style={{ position: "absolute", left: -9999 }}
      >
        Email address
      </label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            flex: "1 1 180px",
            minWidth: 0,
            padding: "10px 12px",
            borderRadius: 6,
            border: "1px solid #c3c3c3",
            color: "#111",
            background: "#fff",
          }}
        />
        <button
          type="submit"
          disabled={state === "sending" || !email.trim()}
          style={{
            padding: "10px 16px",
            borderRadius: 6,
            background: "#fff",
            color: "#063231",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {state === "sending" ? "Sending…" : "Subscribe"}
        </button>
      </div>
      {message ? (
        <p
          role={state === "error" ? "alert" : "status"}
          style={{ marginTop: 8 }}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
