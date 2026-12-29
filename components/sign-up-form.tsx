"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

export default function SignUpForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const form = new FormData(e.currentTarget);
    const name = String(form.get("name")).trim();
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    const confirm = String(form.get("confirm"));

    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    const { error } = await authClient.signUp.email({ name, email, password });

    if (error) {
      setError(authErrorMessage(error.code, error.message));
      setLoading(false);
      return;
    }

    // le compte est créé et la session ouverte : il reste à vérifier le téléphone
    router.push("/verify-phone");
  }

  const input =
    "w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200";

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-3">
      <input name="name" type="text" placeholder="Nom" required className={input} />
      <input name="email" type="email" placeholder="Email" required className={input} />
      <input
        name="password"
        type="password"
        placeholder="Mot de passe (8 caractères minimum)"
        minLength={8}
        required
        className={input}
      />
      <input
        name="confirm"
        type="password"
        placeholder="Confirmer le mot de passe"
        minLength={8}
        required
        className={input}
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
      >
        {loading ? "Création..." : "Créer mon compte"}
      </button>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
      )}

      <p className="pt-2 text-center text-sm text-slate-500">
        Déjà un compte ?{" "}
        <Link href="/signin" className="font-medium text-slate-900 underline">
          Se connecter
        </Link>
      </p>
    </form>
  );
}