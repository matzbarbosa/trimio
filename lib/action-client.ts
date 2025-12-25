import { headers } from "next/headers";
import { createSafeActionClient } from "next-safe-action";
import { ZodError } from "zod";

import { auth } from "@/lib/auth";

// ==========================================
// ERROR CLASSES
// ==========================================

export class ActionError extends Error {
  constructor(
    message: string,
    public code: string = "ACTION_ERROR",
    public statusCode: number = 400,
  ) {
    super(message);
    this.name = "ActionError";
  }
}

export class AuthenticationError extends ActionError {
  constructor(
    message: string = "Você precisa estar logado para realizar esta ação",
  ) {
    super(message, "UNAUTHORIZED", 401);
    this.name = "AuthenticationError";
  }
}

export class ValidationError extends ActionError {
  constructor(message: string = "Dados inválidos") {
    super(message, "VALIDATION_ERROR", 400);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends ActionError {
  constructor(message: string = "Recurso não encontrado") {
    super(message, "NOT_FOUND", 404);
    this.name = "NotFoundError";
  }
}

export class ForbiddenError extends ActionError {
  constructor(
    message: string = "Você não tem permissão para realizar esta ação",
  ) {
    super(message, "FORBIDDEN", 403);
    this.name = "ForbiddenError";
  }
}

export class ConflictError extends ActionError {
  constructor(message: string = "Conflito ao processar a requisição") {
    super(message, "CONFLICT", 409);
    this.name = "ConflictError";
  }
}

export class PaymentError extends ActionError {
  constructor(message: string = "Erro ao processar pagamento") {
    super(message, "PAYMENT_ERROR", 402);
    this.name = "PaymentError";
  }
}

export class RateLimitError extends ActionError {
  constructor(
    message: string = "Muitas requisições. Tente novamente em alguns minutos",
  ) {
    super(message, "RATE_LIMIT", 429);
    this.name = "RateLimitError";
  }
}

// ==========================================
// ERROR MESSAGES (User-friendly)
// ==========================================

export const ERROR_MESSAGES = {
  GENERIC: "Algo deu errado. Tente novamente.",
  UNAUTHORIZED: "Você precisa estar logado para continuar.",
  FORBIDDEN: "Você não tem permissão para esta ação.",
  NOT_FOUND: "Recurso não encontrado.",
  VALIDATION: "Por favor, verifique os dados informados.",
  NETWORK: "Erro de conexão. Verifique sua internet.",
  PAYMENT: "Erro ao processar pagamento. Tente novamente.",
  SUBSCRIPTION_NOT_FOUND: "Nenhuma assinatura encontrada.",
  SUBSCRIPTION_ALREADY_EXISTS: "Você já possui uma assinatura ativa.",
  PLAN_NOT_FOUND: "Plano não encontrado.",
  PLAN_INVALID: "Plano inválido.",
  CHECKOUT_FAILED: "Falha ao criar sessão de pagamento.",
  PORTAL_FAILED: "Falha ao abrir portal de cobrança.",
  CANCEL_FAILED: "Falha ao cancelar assinatura.",
  REACTIVATE_FAILED: "Falha ao reativar assinatura.",
  OTP_INVALID: "Código inválido ou expirado.",
  OTP_SEND_FAILED: "Falha ao enviar código de verificação.",
  EMAIL_SEND_FAILED: "Falha ao enviar e-mail.",
  SMS_SEND_FAILED: "Falha ao enviar SMS.",
} as const;

// ==========================================
// ACTION CLIENT (Public - no auth required)
// ==========================================

export const actionClient = createSafeActionClient({
  handleServerError: (error) => {
    console.error("[Action Error]:", error);

    if (error instanceof ActionError) {
      return error.message;
    }

    if (error instanceof ZodError) {
      const firstError = error.issues[0];
      return firstError?.message || ERROR_MESSAGES.VALIDATION;
    }

    // Log unexpected errors for debugging but return generic message
    console.error("[Unexpected Error]:", error);
    return ERROR_MESSAGES.GENERIC;
  },
});

// ==========================================
// AUTH ACTION CLIENT (Protected - requires auth)
// ==========================================

export const authActionClient = actionClient.use(async ({ next }) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    throw new AuthenticationError();
  }

  return next({
    ctx: {
      userId: session.user.id,
      user: session.user,
      session,
    },
  });
});

// ==========================================
// TYPE EXPORTS
// ==========================================

export type ActionContext = {
  userId: string;
  user: {
    id: string;
    email: string;
    name: string;
    image?: string | null;
    phone?: string | null;
  };
  session: Awaited<ReturnType<typeof auth.api.getSession>>;
};
