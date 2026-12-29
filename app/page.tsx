import SocialButtons from "@/components/social-buttons";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-center text-2xl font-bold text-slate-900">
          Connexion
        </h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          Choisis un compte pour te connecter
        </p>
        <SocialButtons />
        <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200" />
          ou
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <div className="space-y-3">
          <Link
            href="/signin"
            className="block w-full rounded-lg border border-slate-300 px-4 py-3 text-center font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Se connecter avec mon email
          </Link>
          <Link
            href="/signup"
            className="block w-full text-center text-sm font-medium text-slate-900 underline"
          >
            Créer un compte
          </Link>
        </div>
      </div>
    </main>
  );
}