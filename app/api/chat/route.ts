import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, stepCountIs, streamText } from "ai";
import { headers } from "next/headers";

import { SYSTEM_PROMPT } from "@/lib/ai/system-prompt";
import { createTools } from "@/lib/ai/tools";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const maxDuration = 30;

export const POST = async (request: Request) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { messages, chatId } = await request.json();
  const userId = session.user.id;
  const userName = session.user.name?.split(" ")[0] || "there";

  const tools = createTools(userId);

  const personalizedPrompt = `${SYSTEM_PROMPT}

Current user information:
- Name: ${userName}
- User ID: ${userId}

Greet the user by name when appropriate. Always be helpful and focused on barbershop-related assistance.`;

  const result = streamText({
    model: openai("gpt-4o-mini"),
    system: personalizedPrompt,
    messages: await convertToModelMessages(messages),
    tools,
    stopWhen: stepCountIs(5),
    onFinish: async ({ text }) => {
      if (chatId && text) {
        const lastUserMessage = messages[messages.length - 1];
        if (lastUserMessage?.role === "user") {
          const userContent =
            typeof lastUserMessage.content === "string"
              ? lastUserMessage.content
              : lastUserMessage.content?.[0]?.text || "";

          await prisma.message.createMany({
            data: [
              {
                chatId,
                role: "USER",
                content: userContent,
              },
              {
                chatId,
                role: "ASSISTANT",
                content: text,
              },
            ],
          });

          await prisma.chat.update({
            where: { id: chatId },
            data: { updatedAt: new Date() },
          });
        }
      }
    },
  });

  return result.toUIMessageStreamResponse();
};
