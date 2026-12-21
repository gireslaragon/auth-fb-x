import SocialButtons from "@/components/social-buttons";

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
      </div>
    </main>
  );
}