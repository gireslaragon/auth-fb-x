const messages: Record<string, string> = {
  USER_ALREADY_EXISTS: "Un compte existe déjà avec cet email.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Un compte existe déjà avec cet email.",
  INVALID_EMAIL_OR_PASSWORD: "Email ou mot de passe incorrect.",
  INVALID_EMAIL: "Adresse email invalide.",
  PASSWORD_TOO_SHORT: "Le mot de passe est trop court (8 caractères minimum).",
  INVALID_OTP: "Code incorrect. Vérifie-le et réessaie.",
  OTP_EXPIRED: "Ce code a expiré. Demande un nouveau code.",
  OTP_NOT_FOUND: "Aucun code en attente. Demande un nouveau code.",
  TOO_MANY_ATTEMPTS: "Trop de tentatives. Demande un nouveau code.",
  INVALID_PHONE_NUMBER: "Numéro invalide.",
  PHONE_NUMBER_EXIST: "Ce numéro est déjà utilisé par un autre compte.",
};

export function authErrorMessage(code?: string, fallback?: string) {
  return (code && messages[code]) || fallback || "Une erreur est survenue.";
}