"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Provider = "facebook" | "twitter";

const providers: { id: Provider; label: string }[] = [
  { id: "facebook", label: "Facebook" },
  { id: "twitter", label: "X" },
];

export default function LinkedAccounts({ linked }: { linked: string[] }) {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  // erreur renvoyée par Better Auth dans l'URL après une liaison refusée
  const urlError = searchParams.get("error");
  const urlMessage = urlError
    ? urlError.includes("already_linked")
      ? "Ce compte est déjà lié à un autre utilisateur."
      : "La liaison a échoué. Réessaie."
    : null;

  async function link(provider: Provider) {
    setLoading(provider);
    setError(null);

    const { error } = await authClient.linkSocial({
      provider,
      callbackURL: "/profile",
    });

    // en cas de succès, le navigateur est redirigé vers le fournisseur
    if (error) {
      setError(error.message ?? "Une erreur est survenue.");
      setLoading(null);
    }
  }

  return (
    <div className="mt-6 rounded-lg bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-800">Comptes liés</p>
      <p className="mt-1 text-xs text-slate-500">
        Lie tes comptes pour te connecter avec n&apos;importe lequel.
      </p>

      <div className="mt-3 space-y-2">
        {providers.map(({ id, label }) => {
          const isLinked = linked.includes(id);
          return (
            <div
              key={id}
              className="flex items-center justify-between rounded-lg bg-white px-4 py-3 shadow-sm"
            >
              <span className="text-sm font-medium text-slate-700">{label}</span>
              {isLinked ? (
                <span className="rounded-full bg-green-600 px-3 py-1 text-xs font-medium text-white">
                  ✓ Lié
                </span>
              ) : (
                <button
                  onClick={() => link(id)}
                  disabled={loading !== null}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
                >
                  {loading === id ? "Redirection..." : "Lier"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {(error || urlMessage) && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error ?? urlMessage}
        </p>
      )}
    </div>
  );
}