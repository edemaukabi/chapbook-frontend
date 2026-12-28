"use client";

import { useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { apiErrorMessage } from "@/lib/utils";

export default function ResendConfirmation({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  const resend = async () => {
    setState("sending");
    try {
      await api.post("/auth/registration/resend-email/", { email });
      setState("sent");
    } catch (err) {
      toast.error(apiErrorMessage(err, "We couldn't send the email. Please try again."));
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <p role="status" style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
        If that address still needs confirming, a new link is on its way. It can take a few minutes, so check your spam folder too.
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={resend}
      disabled={state === "sending"}
      style={{
        padding: "8px 0",
        background: "none",
        border: "none",
        color: "var(--accent-primary)",
        fontWeight: 600,
        fontSize: "0.9rem",
        cursor: state === "sending" ? "not-allowed" : "pointer",
        opacity: state === "sending" ? 0.7 : 1,
      }}
    >
      {state === "sending" ? "Sending…" : "Send the email again"}
    </button>
  );
}
