import { groq } from "@ai-sdk/groq";
import { experimental_transcribe as transcribe } from "ai";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

export const POST = async (request: Request) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 },
      );
    }

    const audioBuffer = await audioFile.arrayBuffer();

    const result = await transcribe({
      model: groq.transcription("whisper-large-v3"),
      audio: new Uint8Array(audioBuffer),
      providerOptions: { groq: { language: "pt" } },
    });

    return NextResponse.json({ text: result.text });
  } catch (error) {
    console.error("Transcription error:", error);
    return NextResponse.json(
      { error: "Transcription failed" },
      { status: 500 },
    );
  }
};
