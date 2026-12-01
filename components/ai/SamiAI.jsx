"use client";

import { useState, useEffect } from "react";

import { Bot, Send, Plus, Sparkles, User, Loader2 } from "lucide-react";
import {
  ResponsiveButton as Button,
  ResponsiveInput as Input,
} from "@/components/ResponsiveGlisse";

const suggestions = [
  "Tell me about Sami",
  "What are Sami's skills?",
  "Show me Sami's projects",
  "Explain Next.js",
];

export default function SamiAI() {
  // Chat states
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load previous chat from localStorage
  useEffect(() => {
    try {
      const savedChat = localStorage.getItem("samiai-chat");

      if (savedChat) {
        const parsedChat = JSON.parse(savedChat);

        if (Array.isArray(parsedChat)) {
          setMessages(parsedChat);
        }
      }
    } catch (error) {
      console.error("Failed to load chat:", error);
    }

    setIsLoaded(true);
  }, []);

  // Save chat to localStorage
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem("samiai-chat", JSON.stringify(messages));
    } catch (error) {
      console.error("Failed to save chat:", error);
    }
  }, [messages, isLoaded]);

  // Send message with real-time streaming
  const sendMessage = async (text = input) => {
    const message = text.trim();

    if (!message || loading) return;

    const updatedMessages = [
      ...messages,
      {
        role: "user",
        content: message,
      },
    ];

    // Show user message and empty assistant message
    setMessages([
      ...updatedMessages,
      {
        role: "assistant",
        content: "",
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(errorData.error || "Something went wrong");
      }

      if (!response.body) {
        throw new Error("Streaming is not supported.");
      }

      // Read streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";

      // Append incoming token to assistant message
      const appendToken = (token) => {
        if (!token) return;

        setMessages((prev) => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;

          if (lastIndex < 0 || updated[lastIndex].role !== "assistant") {
            return prev;
          }

          updated[lastIndex] = {
            ...updated[lastIndex],
            content: updated[lastIndex].content + token,
          };

          return updated;
        });
      };

      // Process each SSE line
      const processLine = (line) => {
        if (!line.startsWith("data:")) return;

        const data = line.slice(5).trim();

        if (!data || data === "[DONE]") return;

        try {
          const parsed = JSON.parse(data);

          // Handle API stream errors
          if (parsed.error) {
            throw new Error(parsed.error.message || "AI generation failed");
          }

          const token = parsed.choices?.[0]?.delta?.content;

          if (typeof token === "string") {
            appendToken(token);
          }
        } catch (error) {
          if (error instanceof SyntaxError) {
            console.error("Invalid stream data:", data);
            return;
          }

          throw error;
        }
      };

      // Read chunks continuously
      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, {
          stream: true,
        });

        const lines = buffer.split(/\r?\n/);

        // Keep incomplete line for next chunk
        buffer = lines.pop() || "";

        for (const line of lines) {
          processLine(line);
        }
      }

      // Process remaining decoder data
      buffer += decoder.decode();

      if (buffer.trim()) {
        processLine(buffer.trim());
      }
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;

        if (lastIndex < 0 || updated[lastIndex].role !== "assistant") {
          return prev;
        }

        updated[lastIndex] = {
          ...updated[lastIndex],
          content: `Error: ${error.message}`,
        };

        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  // Start a new chat
  const newChat = () => {
    if (loading) return;

    setMessages([]);
    setInput("");

    localStorage.removeItem("samiai-chat");
  };

  return (
    <section className="flex min-h-[85vh] w-full min-w-0 flex-col px-3 sm:px-4">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 sm:mb-6 sm:pb-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10">
            <Bot className="text-accent" size={24} />
          </div>

          <div>
            <h1 className="text-lg font-bold sm:text-xl">SamiAI</h1>

            <p className="text-xs text-white/50">Your AI assistant</p>
          </div>
        </div>

        <Button
          onClick={newChat}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm transition hover:border-accent disabled:opacity-40"
        >
          <Plus size={16} />
          New chat
        </Button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 space-y-5">
        {messages.length === 0 ? (
          /* Welcome Screen */
          <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
              <Sparkles className="text-accent" size={30} />
            </div>

            <h2 className="mb-3 text-3xl font-bold">Hello, I'm SamiAI.</h2>

            <p className="mb-8 max-w-md text-white/50">
              Ask me anything about Sami, his projects, skills or any other
              topic.
            </p>

            <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
              {suggestions.map((item) => (
                <Button
                  key={item}
                  onClick={() => sendMessage(item)}
                  disabled={loading}
                  className="rounded-xl border border-white/10 p-4 text-left text-sm transition hover:border-accent/50 hover:bg-white/5"
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation */
          messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* AI Avatar */}
              {message.role === "assistant" && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                  <Bot className="text-accent" size={19} />
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] break-words rounded-2xl p-4 text-sm leading-7 whitespace-pre-wrap ${
                  message.role === "user"
                    ? "bg-accent text-black"
                    : "bg-[#27272f] text-white"
                }`}
              >
                {message.content ? (
                  <>
                    {message.content}

                    {/* Streaming cursor */}
                    {loading &&
                      index === messages.length - 1 &&
                      message.role === "assistant" && (
                        <span className="ml-1 inline-block animate-pulse font-bold text-accent">
                          ▍
                        </span>
                      )}
                  </>
                ) : (
                  loading &&
                  index === messages.length - 1 && (
                    <Loader2 className="animate-spin text-accent" size={20} />
                  )
                )}
              </div>

              {/* User Avatar */}
              {message.role === "user" && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <User size={19} />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Chat Input */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}
        className="sticky bottom-0 mt-6 w-full min-w-0 bg-[#080D0B] pt-3 sm:mt-8 sm:pt-4"
      >
        <div className="flex w-full min-w-0 items-center gap-2 rounded-2xl border border-white/10 p-2 sm:gap-3">
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask SamiAI anything..."
            disabled={loading}
            className="block h-11 w-0 min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-sm text-white outline-none ring-0 placeholder:text-white/40 focus:border-0 focus:outline-none focus:ring-0"
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent p-0 text-black transition-opacity disabled:opacity-40 sm:h-11 sm:w-11"
          >
            {loading ? (
              <Loader2 size={19} className="animate-spin" />
            ) : (
              <Send size={19} />
            )}
          </button>
        </div>

        <p className="mt-3 text-center text-xs text-white/30">
          SamiAI can make mistakes. Verify important information.
        </p>
      </form>
    </section>
  );
}
