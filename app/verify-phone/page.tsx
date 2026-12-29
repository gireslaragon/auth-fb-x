import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import VerifyPhoneClient from "./verify-phone-client";

async function VerifyPhoneContent() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/");
  if (session.user.phoneNumberVerified) redirect("/profile");

  return <VerifyPhoneClient />;
}

export default function VerifyPhonePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-center text-2xl font-bold text-slate-900">
          Vérifie ton numéro
        </h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          Dernière étape avant d&apos;accéder à ton compte
        </p>
        <Suspense fallback={<p className="mt-6 text-center text-slate-500">Chargement...</p>}>
          <VerifyPhoneContent />
        </Suspense>
      </div>
    </main>
  );
}