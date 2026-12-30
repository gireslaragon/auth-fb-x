// "use client";

// import { useState } from "react";
// import { useSearchParams } from "next/navigation";
// import { authClient } from "@/lib/auth-client";

// type Provider = "facebook" | "twitter";

// const providers: { id: Provider; label: string }[] = [
//   { id: "facebook", label: "Facebook" },
//   { id: "twitter", label: "X" },
// ];

// export default function LinkedAccounts({ linked }: { linked: string[] }) {
//   const searchParams = useSearchParams();
//   const [loading, setLoading] = useState<Provider | null>(null);
//   const [error, setError] = useState<string | null>(null);

//   // erreur renvoyée par Better Auth dans l'URL après une liaison refusée
//   const urlError = searchParams.get("error");
//   const urlMessage = urlError
//     ? urlError.includes("already_linked")
//       ? "Ce compte est déjà lié à un autre utilisateur."
//       : "La liaison a échoué. Réessaie."
//     : null;

//   async function link(provider: Provider) {
//     setLoading(provider);
//     setError(null);

//     const { error } = await authClient.linkSocial({
//       provider,
//       callbackURL: "/profile",
//     });

//     // en cas de succès, le navigateur est redirigé vers le fournisseur
//     if (error) {
//       setError(error.message ?? "Une erreur est survenue.");
//       setLoading(null);
//     }
//   }

//   return (
//     <div className="mt-6 rounded-lg bg-slate-50 p-4">
//       <p className="text-sm font-semibold text-slate-800">Comptes liés</p>
//       <p className="mt-1 text-xs text-slate-500">
//         Lie tes comptes pour te connecter avec n&apos;importe lequel.
//       </p>

//       <div className="mt-3 space-y-2">
//         {providers.map(({ id, label }) => {
//           const isLinked = linked.includes(id);
//           return (
//             <div
//               key={id}
//               className="flex items-center justify-between rounded-lg bg-white px-4 py-3 shadow-sm"
//             >
//               <span className="text-sm font-medium text-slate-700">{label}</span>
//               {isLinked ? (
//                 <span className="rounded-full bg-green-600 px-3 py-1 text-xs font-medium text-white">
//                   ✓ Lié
//                 </span>
//               ) : (
//                 <button
//                   onClick={() => link(id)}
//                   disabled={loading !== null}
//                   className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
//                 >
//                   {loading === id ? "Redirection..." : "Lier"}
//                 </button>
//               )}
//             </div>
//           );
//         })}
//       </div>

//       {(error || urlMessage) && (
//         <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
//           {error ?? urlMessage}
//         </p>
//       )}
//     </div>
//   );
// }

"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Provider = "facebook" | "twitter";

const providers: { id: Provider; label: string }[] = [
    { id: "facebook", label: "Facebook" },
    { id: "twitter", label: "X" },
];

type Props = {
    linked: string[]; // providerId des comptes liés
    total: number; // nombre total de moyens de connexion de l'utilisateur
};

export default function LinkedAccounts({ linked, total }: Props) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [linking, setLinking] = useState<Provider | null>(null);
    const [error, setError] = useState<string | null>(null);

    // pop-up de confirmation du délier
    const [toUnlink, setToUnlink] = useState<Provider | null>(null);
    const [unlinkLoading, setUnlinkLoading] = useState(false);
    const [unlinkError, setUnlinkError] = useState<string | null>(null);

    // erreur renvoyée par Better Auth dans l'URL après une liaison refusée
    const urlError = searchParams.get("error");
    const urlMessage = urlError
        ? urlError.includes("already_linked")
            ? "Ce compte est déjà lié à un autre utilisateur."
            : "La liaison a échoué. Réessaie."
        : null;

    const canUnlink = total > 1; // on ne peut pas délier le dernier moyen de connexion

    async function link(provider: Provider) {
        setLinking(provider);
        setError(null);

        const { error } = await authClient.linkSocial({
            provider,
            callbackURL: "/profile",
        });

        // en cas de succès, le navigateur est redirigé vers le fournisseur
        if (error) {
            setError(error.message ?? "Une erreur est survenue.");
            setLinking(null);
        }
    }

    function closeUnlink() {
        if (unlinkLoading) return;
        setToUnlink(null);
        setUnlinkError(null);
    }

    async function confirmUnlink() {
        if (!toUnlink) return;
        setUnlinkError(null);
        setUnlinkLoading(true);

        // 1. retrouver le compte à délier parmi ceux de l'utilisateur
        const { data: accounts, error: listError } = await authClient.listAccounts();
        const target = accounts?.find((a) => a.providerId === toUnlink);

        if (listError || !target) {
            setUnlinkLoading(false);
            setUnlinkError("Compte introuvable. Recharge la page et réessaie.");
            return;
        }

        // 2. délier : d'abord avec l'id de la ligne, puis avec l'id du fournisseur
        let result = await authClient.unlinkAccount({ accountId: target.id });
        if (result.error && /not found/i.test(result.error.message ?? "")) {
            result = await authClient.unlinkAccount({ accountId: target.accountId });
        }
        const error = result.error;

        setUnlinkLoading(false);

        if (error) {
            if (error.code === "SESSION_EXPIRED") {
                setUnlinkError("Pour des raisons de sécurité, reconnecte-toi puis réessaie.");
            } else if (error.code === "FAILED_TO_UNLINK_LAST_ACCOUNT") {
                setUnlinkError("Tu ne peux pas délier ton dernier moyen de connexion.");
            } else {
                setUnlinkError(error.message ?? "La déconnexion du compte a échoué.");
            }
            return;
        }

        setToUnlink(null);
        router.refresh(); // le bouton « Délier » devient « Lier »
    }

    const label = (id: Provider) => providers.find((p) => p.id === id)?.label;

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
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-slate-700">{label}</span>
                                {isLinked && (
                                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                                        Lié
                                    </span>
                                )}
                            </div>

                            {isLinked ? (
                                <button
                                    onClick={() => setToUnlink(id)}
                                    disabled={!canUnlink}
                                    title={
                                        canUnlink
                                            ? undefined
                                            : "C'est ton seul moyen de connexion : ajoute-en un autre avant de le délier."
                                    }
                                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                                >
                                    Délier
                                </button>
                            ) : (
                                <button
                                    onClick={() => link(id)}
                                    disabled={linking !== null}
                                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
                                >
                                    {linking === id ? "Redirection..." : "Lier"}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>

            {!canUnlink && (
                <p className="mt-3 text-xs text-slate-500">
                    Ce compte est ton seul moyen de connexion : tu ne peux pas le délier tant
                    que tu n&apos;en as pas ajouté un autre (par exemple X ou un mot de passe).
                </p>
            )}

            {(error || urlMessage) && (
                <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error ?? urlMessage}
                </p>
            )}

            {/* Pop-up de confirmation */}
            {toUnlink && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={closeUnlink}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <h2 className="text-lg font-bold text-slate-900">
                            Délier ton compte {label(toUnlink)} ?
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Tu ne pourras plus te connecter avec ce compte {label(toUnlink)}.
                            Tu pourras en lier un autre (ou le même) ensuite.
                        </p>

                        {unlinkError && (
                            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {unlinkError}
                            </p>
                        )}

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={closeUnlink}
                                disabled={unlinkLoading}
                                className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmUnlink}
                                disabled={unlinkLoading}
                                className="flex-1 rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                            >
                                {unlinkLoading ? "Déliaison..." : "Délier"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}