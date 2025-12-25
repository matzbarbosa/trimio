import { BarberShop } from "@/generated/prisma/client";
import {
  ApiResponse,
  createError,
  createSuccess,
  handleDatabaseError,
} from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

// ============================================================================
// Types
// ============================================================================

export type CreateBarbershopInput = Omit<
  BarberShop,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdateBarbershopInput = Partial<CreateBarbershopInput>;

// ============================================================================
// Queries
// ============================================================================

export async function getAllBarbershops(): Promise<ApiResponse<BarberShop[]>> {
  try {
    const barbershops = await prisma.barberShop.findMany({
      orderBy: { createdAt: "desc" },
    });
    return createSuccess(barbershops);
  } catch (error) {
    return handleDatabaseError(error, "getAllBarbershops");
  }
}

export async function getBarbershopById(
  id: string,
): Promise<ApiResponse<BarberShop>> {
  try {
    // Input validation
    if (!id || typeof id !== "string") {
      return createError("VALIDATION_ERROR", "Invalid barbershop ID");
    }

    const barbershop = await prisma.barberShop.findUnique({
      where: { id },
      include: {
        services: true,
      },
    });

    if (!barbershop) {
      return createError("NOT_FOUND", "Barbershop not found");
    }

    return createSuccess(barbershop);
  } catch (error) {
    return handleDatabaseError(error, "getBarbershopById");
  }
}

// ============================================================================
// Mutations
// ============================================================================

export async function createBarbershop(
  data: CreateBarbershopInput,
): Promise<ApiResponse<BarberShop>> {
  try {
    // Input validation
    if (!data.name?.trim()) {
      return createError("VALIDATION_ERROR", "Barbershop name is required");
    }

    const barbershop = await prisma.barberShop.create({
      data: {
        ...data,
        name: data.name.trim(),
      },
    });

    return createSuccess(barbershop);
  } catch (error) {
    return handleDatabaseError(error, "createBarbershop");
  }
}

export async function updateBarbershop(
  id: string,
  data: UpdateBarbershopInput,
): Promise<ApiResponse<BarberShop>> {
  try {
    // Input validation
    if (!id || typeof id !== "string") {
      return createError("VALIDATION_ERROR", "Invalid barbershop ID");
    }

    // Check if barbershop exists
    const existing = await prisma.barberShop.findUnique({ where: { id } });
    if (!existing) {
      return createError("NOT_FOUND", "Barbershop not found");
    }

    const barbershop = await prisma.barberShop.update({
      where: { id },
      data: {
        ...data,
        name: data.name?.trim(),
      },
    });

    return createSuccess(barbershop);
  } catch (error) {
    return handleDatabaseError(error, "updateBarbershop");
  }
}

export async function deleteBarbershop(
  id: string,
): Promise<ApiResponse<BarberShop>> {
  try {
    // Input validation
    if (!id || typeof id !== "string") {
      return createError("VALIDATION_ERROR", "Invalid barbershop ID");
    }

    // Check if barbershop exists
    const existing = await prisma.barberShop.findUnique({ where: { id } });
    if (!existing) {
      return createError("NOT_FOUND", "Barbershop not found");
    }

    const barbershop = await prisma.barberShop.delete({
      where: { id },
    });

    return createSuccess(barbershop);
  } catch (error) {
    return handleDatabaseError(error, "deleteBarbershop");
  }
}
