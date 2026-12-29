"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PhoneVerification from "@/components/phone-verification";

type Props = {
  verified: boolean;
  phoneNumber: string | null;
};

export default function ProfilePhoneSection({ verified, phoneNumber }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (verified) {
    return (
      <div className="mt-6 flex items-center justify-between rounded-lg bg-green-50 p-4">
        <div>
          <p className="text-sm font-semibold text-green-800">Numéro vérifié</p>
          {phoneNumber && (
            <p className="text-xs text-green-700">{phoneNumber}</p>
          )}
        </div>
        <span className="rounded-full bg-green-600 px-3 py-1 text-xs font-medium text-white">
          ✓ Vérifié
        </span>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-lg bg-amber-50 p-4">
      <p className="text-sm font-semibold text-amber-800">
        Numéro de téléphone non vérifié
      </p>

      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="mt-3 w-full rounded-lg bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-700"
        >
          Vérifier mon numéro
        </button>
      ) : (
        <PhoneVerification onVerified={() => router.refresh()} />
      )}
    </div>
  );
}