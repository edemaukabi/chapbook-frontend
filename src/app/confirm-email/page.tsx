"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, BookOpen } from "lucide-react";
import { toast } from "sonner";
import ResendConfirmation from "@/components/auth/ResendConfirmation";
import api from "@/lib/api";
import { apiErrorMessage } from "@/lib/utils";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const mainButton: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "12px",
  borderRadius: "var(--radius-md)",
  background: "var(--gradient-primary)",
  border: "none",
  color: "white",
  fontWeight: 700,
  fontSize: "0.95rem",
  textAlign: "center",
  textDecoration: "none",
};

const copy = {
  ready: ["Confirm your email", "One click and your account is ready."],
  done: ["Email confirmed", "You can log in and start writing."],
  failed: ["This link no longer works", "It may have expired, or you may have used it already. Try logging in, or get a new link."],
  missing: ["Get a new link", "Enter the email you signed up with and we'll send you another link."],
};

function ConfirmEmail() {
  const key = useSearchParams().get("key");
  const [state, setState] = useState<keyof typeof copy>(key ? "ready" : "missing");
  const [confirming, setConfirming] = useState(false);
  const [email, setEmail] = useState("");
  const [title, text] = copy[state];

  // Confirming takes a click because some mail apps open every link to check it.
  const confirm = async () => {
    setConfirming(true);
    try {
      await api.post("/auth/registration/verify-email/", { key });
      setState("done");
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404 || status === 400) setState("failed");
      else toast.error(apiErrorMessage(err, "We couldn't confirm your email. Please try again."));
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 16px" }}>
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "var(--radius-xl)",
          padding: "40px 36px",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "var(--radius-lg)",
              background: "var(--gradient-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            {state === "failed" ? <AlertCircle size={24} color="white" /> : <BookOpen size={24} color="white" />}
          </div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 6, color: "var(--text-primary)", textWrap: "balance" }}>
            {title}
          </h1>
          <p role="status" style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.6, textWrap: "balance" }}>
            {text}
          </p>
        </div>

        {state === "ready" && (
          <button
            type="button"
            onClick={confirm}
            disabled={confirming}
            style={{ ...mainButton, cursor: confirming ? "not-allowed" : "pointer", opacity: confirming ? 0.7 : 1 }}
          >
            {confirming ? "Confirming…" : "Confirm my email"}
          </button>
        )}

        {state === "done" && <Link href="/login" style={mainButton}>Log in</Link>}

        {(state === "failed" || state === "missing") && (
          <div>
            <label htmlFor="confirm-email" style={{ display: "block", marginBottom: 6, fontSize: "0.85rem", fontWeight: 500, color: "var(--text-secondary)" }}>
              Email
            </label>
            <input
              id="confirm-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value.trim())}
              placeholder="you@example.com"
              autoComplete="email"
              style={{
                width: "100%",
                padding: "12px 14px",
                marginBottom: 8,
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-color)",
                borderRadius: "var(--radius-md)",
                color: "var(--text-primary)",
                fontSize: "0.95rem",
              }}
            />
            <div style={{ textAlign: "center" }}>
              {emailRegex.test(email) ? (
                <ResendConfirmation key={email} email={email} />
              ) : (
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", padding: "8px 0" }}>
                  Type your full email address to get a new link.
                </p>
              )}
            </div>
          </div>
        )}

        {state !== "done" && (
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <Link
              href="/login"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.875rem", color: "var(--text-muted)", textDecoration: "none" }}
            >
              <ArrowLeft size={14} />
              Back to login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ConfirmEmailPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "80vh" }} />}>
      <ConfirmEmail />
    </Suspense>
  );
}
