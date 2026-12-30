import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { account } from "@/db/schema";
import SignOutButton from "@/components/sign-out-button";
import ProfilePhoneSection from "@/components/profile-phone-section";
import LinkedAccounts from "@/components/linked-accounts";
import DeleteAccount from "@/components/delete-account";

async function ProfileCard() {
  const session = await auth.api.getSession({ headers: await headers() });

  // vraie vérification côté serveur (le proxy ne regarde que le cookie)
  if (!session) redirect("/");

  const { user } = session;

  // quels moyens de connexion cet utilisateur a-t-il ?
  const accounts = await db
    .select({ providerId: account.providerId })
    .from(account)
    .where(eq(account.userId, user.id));

  const hasPassword = accounts.some((a) => a.providerId === "credential");

  // compte créé par email : le numéro vérifié est obligatoire
  if (hasPassword && !user.phoneNumberVerified) {
    redirect("/verify-phone");
  }

  return (
    <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
      <div className="flex flex-col items-center text-center">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name}
            className="h-24 w-24 rounded-full object-cover ring-4 ring-slate-100"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-200 text-3xl font-bold text-slate-500">
            {user.name.charAt(0).toUpperCase()}
          </div>
        )}
        <h1 className="mt-4 text-2xl font-bold text-slate-900">{user.name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {user.email || "Aucun email fourni"}
        </p>
      </div>

      <ProfilePhoneSection
        verified={!!user.phoneNumberVerified}
        phoneNumber={user.phoneNumber ?? null}
      />

      <LinkedAccounts
        linked={accounts.map((a) => a.providerId)}
        total={accounts.length}
      />

      <div className="mt-6 rounded-lg bg-slate-50 p-4 text-xs text-slate-500">
        <p>
          <span className="font-semibold">ID :</span> {user.id}
        </p>
      </div>

      <div className="mt-6">
        <SignOutButton />
      </div>

      <div className="mt-3">
        <DeleteAccount hasPassword={hasPassword} />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6">
      <Suspense
        fallback={<p className="text-slate-500">Chargement du profil...</p>}
      >
        <ProfileCard />
      </Suspense>
    </main>
  );
}