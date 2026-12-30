"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

const RESEND_DELAY = 30; // secondes

type Props = {
    onVerified: () => void;
};

export default function PhoneVerification({ onVerified }: Props) {
    const [step, setStep] = useState<"phone" | "code">("phone");
    const [phone, setPhone] = useState("");
    const [code, setCode] = useState("");
    const [countdown, setCountdown] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // décompte d'une seconde à la fois
    useEffect(() => {
        if (countdown <= 0) return;
        const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [countdown]);

    async function sendCode() {
        setError(null);

        const cleaned = phone.replace(/[\s.-]/g, "");
        if (!/^\+[1-9]\d{7,14}$/.test(cleaned)) {
            setError("Entre ton numéro au format international, par exemple +237612345678.");
            return;
        }

        setLoading(true);

        // 1. le numéro est-il libre ? (avant d'envoyer quoi que ce soit)
        const check = await fetch("/api/phone/check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phoneNumber: cleaned }),
        });

        if (!check.ok) {
            setLoading(false);
            setError(
                check.status === 429
                    ? "Trop de tentatives, réessaie dans une minute."
                    : "Impossible de vérifier le numéro. Réessaie."
            );
            return;
        }

        const { available } = await check.json();
        if (!available) {
            setLoading(false);
            setError("Ce numéro est déjà utilisé par un autre compte.");
            return;
        }

        // 2. seulement si le numéro est libre, on envoie le code
        const { error } = await authClient.phoneNumber.sendOtp({
            phoneNumber: cleaned,
        });
        setLoading(false);

        if (error) {
            setError(authErrorMessage(error.code, error.message));
            return;
        }

        setPhone(cleaned);
        setCode("");
        setStep("code");
        setCountdown(RESEND_DELAY);
    }

    async function verifyCode(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const { error } = await authClient.phoneNumber.verify({
            phoneNumber: phone,
            code,
            updatePhoneNumber: true, // rattache le numéro à l'utilisateur connecté
        });

        if (error) {
            setError(authErrorMessage(error.code, error.message));
            setLoading(false);
            return;
        }

        onVerified();
    }

    const input =
        "w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200";

    if (step === "phone") {
        return (
            <div className="mt-6 space-y-3">
                <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+237 6XX XX XX XX"
                    autoComplete="tel"
                    className={input}
                />
                <p className="text-xs text-slate-500">
                    Numéro WhatsApp, avec l&apos;indicatif du pays.
                </p>
                <button
                    onClick={sendCode}
                    disabled={loading || phone.trim() === ""}
                    className="w-full rounded-lg bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
                >
                    {loading ? "Envoi..." : "Recevoir le code"}
                </button>
                {error && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
                )}
            </div>
        );
    }

    return (
        <form onSubmit={verifyCode} className="mt-6 space-y-3">
            <p className="text-center text-sm text-slate-600">
                Un code à 6 chiffres a été envoyé au <strong>{phone}</strong>.
            </p>

            <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className={`${input} text-center text-2xl tracking-[0.5em]`}
            />

            <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="w-full rounded-lg bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
            >
                {loading ? "Vérification..." : "Valider"}
            </button>

            {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
            )}

            <div className="pt-2 text-center text-sm text-slate-500">
                {countdown > 0 ? (
                    <span>Renvoyer le code dans {countdown} s</span>
                ) : (
                    <button
                        type="button"
                        onClick={sendCode}
                        disabled={loading}
                        className="font-medium text-slate-900 underline disabled:opacity-60"
                    >
                        Je n&apos;ai pas reçu le code, renvoyer
                    </button>
                )}
            </div>

            <button
                type="button"
                onClick={() => {
                    setStep("phone");
                    setError(null);
                    setCountdown(0);
                }}
                className="block w-full text-center text-xs text-slate-400 underline"
            >
                Changer de numéro
            </button>
        </form>
    );
}