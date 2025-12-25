"use client";

import { useChat } from "@ai-sdk/react";
import {
  Mic01Icon,
  SentIcon,
  SparklesIcon,
  StopIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DefaultChatTransport } from "ai";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

function formatMarkdown(text: string) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];

  lines.forEach((line, lineIndex) => {
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={lineIndex} className="mt-3 mb-1 text-sm font-bold">
          {formatInlineMarkdown(line.slice(4))}
        </h3>,
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2 key={lineIndex} className="mt-3 mb-1 text-base font-bold">
          {formatInlineMarkdown(line.slice(3))}
        </h2>,
      );
    } else if (line.startsWith("# ")) {
      elements.push(
        <h1 key={lineIndex} className="mt-3 mb-2 text-lg font-bold">
          {formatInlineMarkdown(line.slice(2))}
        </h1>,
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      elements.push(
        <li key={lineIndex} className="ml-4 list-disc text-sm">
          {formatInlineMarkdown(line.slice(2))}
        </li>,
      );
    } else if (/^\d+\.\s/.test(line)) {
      const content = line.replace(/^\d+\.\s/, "");
      elements.push(
        <li key={lineIndex} className="ml-4 list-decimal text-sm">
          {formatInlineMarkdown(content)}
        </li>,
      );
    } else if (line.trim() === "") {
      elements.push(<br key={lineIndex} />);
    } else {
      elements.push(
        <p key={lineIndex} className="text-sm leading-relaxed">
          {formatInlineMarkdown(line)}
        </p>,
      );
    }
  });

  return elements;
}

function formatInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let keyIndex = 0;

  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    const italicMatch = remaining.match(/\*(.+?)\*/);
    const codeMatch = remaining.match(/`(.+?)`/);

    const matches = [
      boldMatch && { type: "bold", match: boldMatch },
      italicMatch &&
        !boldMatch?.index
          ?.toString()
          .startsWith(italicMatch.index?.toString() || "") && {
          type: "italic",
          match: italicMatch,
        },
      codeMatch && { type: "code", match: codeMatch },
    ].filter(Boolean) as { type: string; match: RegExpMatchArray }[];

    if (matches.length === 0) {
      parts.push(remaining);
      break;
    }

    const firstMatch = matches.reduce((a, b) =>
      (a.match.index ?? 0) < (b.match.index ?? 0) ? a : b,
    );

    const beforeText = remaining.slice(0, firstMatch.match.index);
    if (beforeText) {
      parts.push(beforeText);
    }

    const content = firstMatch.match[1];
    if (firstMatch.type === "bold") {
      parts.push(
        <strong key={keyIndex++} className="font-semibold">
          {content}
        </strong>,
      );
    } else if (firstMatch.type === "italic") {
      parts.push(
        <em key={keyIndex++} className="italic">
          {content}
        </em>,
      );
    } else if (firstMatch.type === "code") {
      parts.push(
        <code
          key={keyIndex++}
          className="bg-foreground/10 rounded px-1 py-0.5 font-mono text-xs"
        >
          {content}
        </code>,
      );
    }

    remaining = remaining.slice(
      (firstMatch.match.index ?? 0) + firstMatch.match[0].length,
    );
  }

  return parts.length === 1 ? parts[0] : <Fragment>{parts}</Fragment>;
}

const AGENT_NAME = "Blade";
const GREETING_MESSAGE = (name: string) =>
  `Hey ${name}! 👋 I'm ${AGENT_NAME}, your personal Trimio assistant. I can help you find barbershops, check services and prices, manage your bookings, or answer any questions about the app. What can I do for you today? 💈`;

export default function ChatPage() {
  const { data: session } = useSession();
  const userName = session?.user?.name?.split(" ")[0] || "there";
  const [chatId, setChatId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { chatId },
      }),
    [chatId],
  );

  const { messages, sendMessage, status } = useChat({
    transport,
  });

  const greetingMessage = {
    id: "greeting",
    role: "assistant" as const,
    parts: [{ type: "text" as const, text: GREETING_MESSAGE(userName) }],
  };

  const allMessages = [greetingMessage, ...messages];

  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    let cancelled = false;

    const createChat = async () => {
      try {
        const response = await fetch("/api/chat/create", {
          method: "POST",
        });
        if (response.ok && !cancelled) {
          const data = await response.json();
          setChatId(data.id);
        }
      } catch (error) {
        console.error("Failed to create chat:", error);
      }
    };

    if (session?.user?.id && !chatId) {
      createChat();
    }

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, chatId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");

    sendMessage({ text: userMessage });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        stream.getTracks().forEach((track) => track.stop());

        const formData = new FormData();
        formData.append("audio", audioBlob, "recording.webm");

        try {
          const response = await fetch("/api/chat/transcribe", {
            method: "POST",
            body: formData,
          });

          if (response.ok) {
            const { text } = await response.json();
            if (text) {
              setInput(text);
              inputRef.current?.focus();
            }
          }
        } catch (error) {
          console.error("Transcription failed:", error);
        }
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error("Failed to start recording:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const getMessageText = (message: (typeof allMessages)[0]) => {
    return message.parts
      .filter((part) => part.type === "text")
      .map((part) => (part as { type: "text"; text: string }).text)
      .join("");
  };

  return (
    <div className="flex h-[calc(100dvh-env(safe-area-inset-top)-60px-80px)] flex-col">
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overscroll-y-contain scroll-smooth px-4"
      >
        <div className="mx-auto max-w-2xl space-y-3 py-4">
          {allMessages.map((message, index) => (
            <div
              key={message.id}
              className={cn(
                "animate-in fade-in-0 slide-in-from-bottom-2 flex duration-300",
                message.role === "user" ? "justify-end" : "justify-start",
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {message.role === "assistant" && (
                <div className="bg-primary/10 mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                  <HugeiconsIcon
                    icon={SparklesIcon}
                    className="text-primary size-4"
                  />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted",
                )}
              >
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  {message.role === "assistant" ? (
                    formatMarkdown(getMessageText(message))
                  ) : (
                    <p className="m-0 text-sm leading-relaxed whitespace-pre-wrap">
                      {getMessageText(message)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="animate-in fade-in-0 slide-in-from-bottom-2 flex duration-300">
              <div className="bg-primary/10 mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                <HugeiconsIcon
                  icon={SparklesIcon}
                  className="text-primary size-4 animate-pulse"
                />
              </div>
              <div className="bg-muted rounded-2xl px-4 py-3">
                <div className="flex items-center gap-1">
                  <span className="bg-foreground/30 h-2 w-2 animate-bounce rounded-full [animation-delay:-0.3s]" />
                  <span className="bg-foreground/30 h-2 w-2 animate-bounce rounded-full [animation-delay:-0.15s]" />
                  <span className="bg-foreground/30 h-2 w-2 animate-bounce rounded-full" />
                </div>
              </div>
            </div>
          )}
          <div className="h-4" />
        </div>
      </div>

      <div className="bg-background/95 border-t px-4 py-3 backdrop-blur-xl">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-2xl items-center gap-2"
        >
          <Button
            type="button"
            variant={isRecording ? "destructive" : "ghost"}
            size="icon"
            className={cn(
              "shrink-0 transition-all",
              isRecording && "animate-pulse",
            )}
            onClick={isRecording ? stopRecording : startRecording}
          >
            <HugeiconsIcon
              icon={isRecording ? StopIcon : Mic01Icon}
              className="size-5"
            />
          </Button>

          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message ${AGENT_NAME}...`}
            className="flex-1"
            disabled={isLoading || isRecording}
          />

          <Button
            type="submit"
            size="icon"
            className="shrink-0"
            disabled={!input.trim() || isLoading}
          >
            <HugeiconsIcon icon={SentIcon} className="size-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
