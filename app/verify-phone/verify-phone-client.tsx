"use client";

import { useRouter } from "next/navigation";
import PhoneVerification from "@/components/phone-verification";

export default function VerifyPhoneClient() {
  const router = useRouter();

  return (
    <PhoneVerification
      onVerified={() => {
        router.push("/profile");
        router.refresh();
      }}
    />
  );
}