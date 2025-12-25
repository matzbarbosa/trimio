import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const POST = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const chat = await prisma.chat.create({
    data: {
      userId: session.user.id,
      title: "New Chat",
    },
  });

  return NextResponse.json({ id: chat.id });
};
