"use client";

import { useState, useRef, useEffect } from "react";
import type { Product } from "@/lib/types";
import type { AssistantMessage } from "@/lib/ai-assistant";
import { createMessage } from "@/lib/ai-assistant";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

type ChatMessage = AssistantMessage & {
  suggestedProducts?: Product[];
  followUpQuestions?: string[];
};

export function ChatWidget() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      ...createMessage(
        "assistant",
        "Hi! I'm your TaxAdvisor assistant. Ask me anything about our tax software products — I can recommend, compare, and explain features.",
      ),
      followUpQuestions: [
        "What product do you recommend for a simple return?",
        "Compare Deluxe and Premier",
        "What's the cheapest option?",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput("");
    setMessages((prev) => [...prev, createMessage("user", trimmed)]);
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          createMessage("assistant", data.error ?? "Something went wrong. Please try again."),
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          ...createMessage("assistant", data.reply),
          suggestedProducts: data.suggestedProducts,
          followUpQuestions: data.followUpQuestions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        createMessage("assistant", "Sorry, I couldn't reach the server. Please try again."),
      ]);
    } finally {
      setLoading(false);
    }
  }

  function renderContent(content: string) {
    // Lightweight markdown: bold, headings, bullets, tables stay as preformatted text
    return content.split("\n").map((line, i) => {
      const formatted = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      if (line.startsWith("## ")) {
        return (
          <h4 key={i} className="mb-1 mt-2 text-base font-bold text-slate-900">
            {line.slice(3)}
          </h4>
        );
      }
      if (line.startsWith("• ") || line.startsWith("- ")) {
        return (
          <p key={i} className="ml-2 text-sm" dangerouslySetInnerHTML={{ __html: formatted }} />
        );
      }
      return (
        <p key={i} className="text-sm" dangerouslySetInnerHTML={{ __html: formatted || "&nbsp;" }} />
      );
    });
  }

  return (
    <div className="flex h-[600px] flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm">
          🤖
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">TaxAdvisor AI Assistant</p>
          <p className="text-xs text-slate-500">Simulated product recommendation assistant</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 text-slate-800"
                }`}
              >
                {msg.role === "assistant" ? renderContent(msg.content) : (
                  <p className="text-sm">{msg.content}</p>
                )}

                {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.suggestedProducts.map((product) => (
                      <div
                        key={product.id}
                        className="rounded-lg border border-slate-200 bg-white p-3 text-slate-800"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">{product.name}</span>
                          <span className="text-sm font-medium text-brand-600">
                            {formatPrice(product.price, product.currency)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">{product.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {msg.followUpQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-slate-100 px-4 py-3">
                <div className="flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <form
        className="flex gap-2 border-t border-slate-200 px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about products, features, pricing…"
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !input.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}
