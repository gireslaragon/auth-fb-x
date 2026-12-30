import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { phoneNumber } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { user as userTable } from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    deleteUser: {
      enabled: true,
    },
  },
  rateLimit: {
    enabled: true, // par défaut, Better Auth ne limite qu'en production
    customRules: {
      "/phone-number/send-otp": { window: 60, max: 3 }, // 3 envois par minute
      "/phone-number/verify": { window: 60, max: 5 },    // 5 essais de code par minute
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/phone-number/send-otp") return;

      const phone = ctx.body?.phoneNumber;
      if (typeof phone !== "string") return;

      // le numéro n'est enregistré qu'une fois vérifié : s'il existe, il est pris
      const [existing] = await db
        .select({ id: userTable.id })
        .from(userTable)
        .where(eq(userTable.phoneNumber, phone))
        .limit(1);

      if (existing) {
        throw new APIError("BAD_REQUEST", {
          message: "Ce numéro est déjà utilisé par un autre compte.",
        });
      }
    }),
  },
  socialProviders: {
    facebook: {
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
    },
    twitter: {
      clientId: process.env.TWITTER_CLIENT_ID!,
      clientSecret: process.env.TWITTER_CLIENT_SECRET!,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["facebook", "twitter"],
      allowDifferentEmails: true,
    },
  },
  plugins: [
    phoneNumber({
      otpLength: 6,
      expiresIn: 300, // le code expire après 5 minutes
      sendOTP: async ({ phoneNumber, code }) => {
        // temporaire : on affiche le code dans le terminal
        console.log(`[OTP] Code pour ${phoneNumber} : ${code}`);
      },
    }),
    nextCookies(), // doit rester en dernier
  ],
});