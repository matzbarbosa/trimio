import { z } from "zod";

// ==========================================
// SUBSCRIPTION SCHEMAS
// ==========================================

export const checkoutSchema = z.object({
  planId: z
    .string({ error: "ID do plano é obrigatório" })
    .uuid("ID do plano inválido"),
});

export const manageSubscriptionSchema = z.object({
  action: z.enum(["cancel", "reactivate"], {
    error: "Ação deve ser 'cancel' ou 'reactivate'",
  }),
});

// ==========================================
// TYPE EXPORTS
// ==========================================

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ManageSubscriptionInput = z.infer<typeof manageSubscriptionSchema>;
