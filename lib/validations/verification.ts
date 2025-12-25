import { z } from "zod";

// ==========================================
// VERIFICATION SCHEMAS
// ==========================================

export const verificationMethodSchema = z.enum(["email", "phone"], {
  error: "Método deve ser 'email' ou 'phone'",
});

export const sendVerificationSchema = z
  .object({
    method: verificationMethodSchema,
    email: z.email("E-mail inválido").optional(),
    phone: z
      .string()
      .min(10, "Telefone deve ter pelo menos 10 dígitos")
      .optional(),
    name: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.method === "email") return !!data.email;
      if (data.method === "phone") return !!data.phone;
      return false;
    },
    {
      error: "E-mail ou telefone é obrigatório dependendo do método escolhido",
      path: ["email"],
    },
  );

export const checkVerificationSchema = z
  .object({
    method: verificationMethodSchema,
    email: z.email("E-mail inválido").optional(),
    phone: z
      .string()
      .min(10, "Telefone deve ter pelo menos 10 dígitos")
      .optional(),
    otp: z
      .string({ error: "Código de verificação é obrigatório" })
      .length(6, "Código deve ter 6 dígitos")
      .regex(/^\d+$/, "Código deve conter apenas números"),
  })
  .refine(
    (data) => {
      if (data.method === "email") return !!data.email;
      if (data.method === "phone") return !!data.phone;
      return false;
    },
    {
      error: "E-mail ou telefone é obrigatório dependendo do método escolhido",
      path: ["email"],
    },
  );

// ==========================================
// TYPE EXPORTS
// ==========================================

export type VerificationMethod = z.infer<typeof verificationMethodSchema>;
export type SendVerificationInput = z.infer<typeof sendVerificationSchema>;
export type CheckVerificationInput = z.infer<typeof checkVerificationSchema>;
