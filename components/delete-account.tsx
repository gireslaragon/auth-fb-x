// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { authClient } from "@/lib/auth-client";

// export default function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
//   const router = useRouter();
//   const [confirming, setConfirming] = useState(false);
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);

//   async function handleDelete() {
//     setError(null);
//     setLoading(true);

//     // compte avec mot de passe : on le demande. Sinon, session fraîche exigée.
//     const { error } = await authClient.deleteUser(
//       hasPassword ? { password } : {}
//     );

//     if (error) {
//       setLoading(false);
//       if (error.code === "INVALID_PASSWORD") {
//         setError("Mot de passe incorrect.");
//       } else if (error.code === "SESSION_EXPIRED") {
//         setError("Pour des raisons de sécurité, reconnecte-toi puis réessaie.");
//       } else {
//         setError(error.message ?? "La suppression a échoué.");
//       }
//       return;
//     }

//     router.push("/");
//     router.refresh();
//   }

//   if (!confirming) {
//     return (
//       <button
//         onClick={() => setConfirming(true)}
//         className="w-full rounded-lg border border-red-300 px-4 py-3 font-medium text-red-600 transition hover:bg-red-50"
//       >
//         Supprimer mon compte
//       </button>
//     );
//   }

//   return (
//     <div className="rounded-lg bg-red-50 p-4">
//       <p className="text-sm font-semibold text-red-800">
//         Supprimer définitivement ton compte ?
//       </p>
//       <p className="mt-1 text-xs text-red-700">
//         Toutes tes données et tous tes comptes liés seront supprimés. Cette action
//         est irréversible.
//       </p>

//       {hasPassword && (
//         <input
//           type="password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           placeholder="Ton mot de passe"
//           className="mt-3 w-full rounded-lg border border-red-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-red-400"
//         />
//       )}

//       <div className="mt-3 flex gap-2">
//         <button
//           onClick={handleDelete}
//           disabled={loading || (hasPassword && password === "")}
//           className="flex-1 rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
//         >
//           {loading ? "Suppression..." : "Oui, supprimer"}
//         </button>
//         <button
//           onClick={() => {
//             setConfirming(false);
//             setPassword("");
//             setError(null);
//           }}
//           disabled={loading}
//           className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
//         >
//           Annuler
//         </button>
//       </div>

//       {error && (
//         <p className="mt-3 rounded-lg bg-white p-3 text-sm text-red-600">{error}</p>
//       )}
//     </div>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function close() {
    if (loading) return;
    setOpen(false);
    setPassword("");
    setError(null);
  }

  // fermeture avec la touche Échap
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) {
        setOpen(false);
        setPassword("");
        setError(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading]);

  async function handleDelete() {
    setError(null);
    setLoading(true);

    // compte avec mot de passe : on le demande. Sinon, session fraîche exigée.
    const { error } = await authClient.deleteUser(
      hasPassword ? { password } : {}
    );

    if (error) {
      setLoading(false);
      if (error.code === "INVALID_PASSWORD") {
        setError("Mot de passe incorrect.");
      } else if (error.code === "SESSION_EXPIRED") {
        setError("Pour des raisons de sécurité, reconnecte-toi puis réessaie.");
      } else {
        setError(error.message ?? "La suppression a échoué.");
      }
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-lg border border-red-300 px-4 py-3 font-medium text-red-600 transition hover:bg-red-50"
      >
        Supprimer mon compte
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-xl text-red-600">
              !
            </div>

            <h2 id="delete-title" className="mt-4 text-lg font-bold text-slate-900">
              Supprimer définitivement ton compte ?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Toutes tes données et tous tes comptes liés seront supprimés. Cette
              action est irréversible.
            </p>

            {hasPassword && (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ton mot de passe"
                autoFocus
                className="mt-4 w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
            )}

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={close}
                disabled={loading}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Annuler
              </button>
              <button
                onClick={handleDelete}
                disabled={loading || (hasPassword && password === "")}
                className="flex-1 rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {loading ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}