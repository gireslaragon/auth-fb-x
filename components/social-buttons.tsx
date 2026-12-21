"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type Provider = "facebook" | "twitter";

export default function SocialButtons() {
  const [loading, setLoading] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn(provider: Provider) {
    setLoading(provider);
    setError(null);
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL: "/profile",
    });
    // en cas de succès, le navigateur est redirigé : on n'arrive ici qu'en cas d'erreur
    if (error) {
      setError(error.message ?? "Une erreur est survenue");
      setLoading(null);
    }
  }

  return (
    <div className="mt-6 space-y-3">
      <button
        onClick={() => handleSignIn("facebook")}
        disabled={loading !== null}
        className="w-full rounded-lg bg-[#1877F2] px-4 py-3 font-medium text-white transition hover:bg-[#166fe0] disabled:opacity-60"
      >
        {loading === "facebook" ? "Redirection..." : "Continuer avec Facebook"}
      </button>

      <button
        onClick={() => handleSignIn("twitter")}
        disabled={loading !== null}
        className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
      >
        {loading === "twitter" ? "Redirection..." : "Continuer avec X"}
      </button>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}