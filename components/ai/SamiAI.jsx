
"use client";

import { useState, useEffect } from "react";

import {
  Bot,
  Send,
  Plus,
  Sparkles,
  User,
  Loader2,
} from "lucide-react";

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

    localStorage.setItem(
      "samiai-chat",
      JSON.stringify(messages)
    );
  }, [messages, isLoaded]);

  // Send message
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

    // Show user message and empty AI message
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
        const errorData = await response.json();

        throw new Error(
          errorData.error || "Something went wrong"
        );
      }

      if (!response.body) {
        throw new Error("Streaming is not supported.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, {
          stream: true,
        });

        const lines = buffer.split("\n");

        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data:")) continue;

          const data = line.slice(5).trim();

          if (!data || data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);

            const token =
              parsed.choices?.[0]?.delta?.content;

            if (typeof token === "string" && token) {
              setMessages((prev) => {
                const updated = [...prev];

                const lastIndex = updated.length - 1;

                updated[lastIndex] = {
                  ...updated[lastIndex],

                  content:
                    updated[lastIndex].content + token,
                };

                return updated;
              });
            }
          } catch (error) {
            console.error("Stream parsing error:", error);
          }
        }
      }

      // Process any remaining buffered data
      buffer += decoder.decode();

      if (buffer.startsWith("data:")) {
        const data = buffer.slice(5).trim();

        if (data && data !== "[DONE]") {
          try {
            const parsed = JSON.parse(data);
            const token =
              parsed.choices?.[0]?.delta?.content;

            if (typeof token === "string" && token) {
              setMessages((prev) => {
                const updated = [...prev];
                const lastIndex = updated.length - 1;

                updated[lastIndex] = {
                  ...updated[lastIndex],
                  content:
                    updated[lastIndex].content + token,
                };

                return updated;
              });
            }
          } catch {
            // Ignore invalid remaining data
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;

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

          <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center">
            <Bot className="text-accent" size={24} />
          </div>

          <div>
            <h1 className="text-lg font-bold sm:text-xl">
              SamiAI
            </h1>

            <p className="text-xs text-white/50">
              Your AI assistant
            </p>
          </div>

        </div>

        <button
          onClick={newChat}
          disabled={loading}
          className="flex items-center gap-2 text-sm border border-white/10 rounded-lg px-3 py-2 hover:border-accent transition disabled:opacity-40"
        >
          <Plus size={16} />
          New chat
        </button>

      </div>

      {/* Chat Messages */}
      <div className="flex-1 space-y-5">

        {messages.length === 0 ? (

          /* Welcome Screen */
          <div className="flex flex-col items-center justify-center text-center min-h-[55vh]">

            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-5">
              <Sparkles
                className="text-accent"
                size={30}
              />
            </div>

            <h2 className="text-3xl font-bold mb-3">
              Hello, I'm SamiAI.
            </h2>

            <p className="text-white/50 max-w-md mb-8">
              Ask me anything about Sami, his projects,
              skills or any other topic.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">

              {suggestions.map((item) => (
                <button
                  key={item}
                  onClick={() => sendMessage(item)}
                  disabled={loading}
                  className="text-left p-4 rounded-xl border border-white/10 hover:border-accent/50 hover:bg-white/5 transition text-sm"
                >
                  {item}
                </button>
              ))}

            </div>

          </div>

        ) : (

          /* Conversation */
          messages.map((message, index) => (

            <div
              key={index}
              className={`flex gap-3 ${
                message.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >

              {/* AI Avatar */}
              {message.role === "assistant" && (
                <div className="w-9 h-9 shrink-0 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Bot className="text-accent" size={19} />
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-7 whitespace-pre-wrap break-words ${
                  message.role === "user"
                    ? "bg-accent text-black"
                    : "bg-[#27272f] text-white"
                }`}
              >

                {message.content || (
                  loading &&
                  index === messages.length - 1 && (
                    <Loader2
                      className="animate-spin"
                      size={18}
                    />
                  )
                )}

              </div>

              {/* User Avatar */}
              {message.role === "user" && (
                <div className="w-9 h-9 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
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
        className="sticky bottom-0 mt-6 bg-[#080D0B] pt-3 sm:mt-8 sm:pt-4"
      >

        <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-white/10 p-2 focus-within:border-accent/60 sm:gap-3">

          <input
            value={input}
            onChange={(event) =>
              setInput(event.target.value)
            }
            placeholder="Ask SamiAI anything..."
            disabled={loading}
            className="flex-1 bg-transparent outline-none px-3 py-2 text-sm min-w-0"
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-black disabled:opacity-40 sm:h-11 sm:w-11"
          >

            {loading ? (
              <Loader2
                size={19}
                className="animate-spin"
              />
            ) : (
              <Send size={19} />
            )}

          </button>

        </div>

        <p className="text-center text-xs text-white/30 mt-3">
          SamiAI can make mistakes. Verify important information.
        </p>

      </form>

    </section>
  );
}
