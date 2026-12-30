"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { DropMark } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

const WELCOME_MESSAGE = {
  role: "assistant",
  content:
    "Assalamu alaikum! I'm Hemora Assistant. Ask me anything about blood donation — eligibility, how to prepare, what happens on donation day, aftercare, or how to respond to a request.",
};

const QUICK_PROMPTS = [
  "Am I eligible to donate?",
  "How do I prepare before donating?",
  "How often can I donate?",
  "What should I do after donation?",
];

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const sendMessage = async (text) => {
    const content = String(text ?? "").trim();
    if (!content || sending) return;

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.filter((_, index) => index > 0 || messages.length > 1),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.reply) {
        throw new Error(data?.message || "The assistant could not reply right now.");
      }
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setMessages(nextMessages);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Close Hemora Assistant chat" : "Open Hemora Assistant chat"}
        className={cn(
          "fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full bg-wine px-4 py-3.5 text-sm font-bold text-[#fff7f1] shadow-[0_20px_45px_-15px_rgba(76,17,28,0.85)] transition hover:-translate-y-0.5 hover:bg-wine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:bottom-7 sm:right-7",
          !open && "animate-soft-pulse",
        )}
      >
        {open ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
        <span className={cn(open ? "hidden" : "hidden sm:inline")}>Ask Hemora AI</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Hemora Assistant chat"
          className="fixed bottom-24 right-4 z-50 flex h-[560px] max-h-[calc(100dvh-8rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[1.6rem] border border-[#eadfd7] bg-[#fffdfb] shadow-[0_35px_80px_-30px_rgba(60,15,24,0.6)] sm:right-7 sm:w-[400px]"
        >
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#4c111c] via-[#6f1d2b] to-[#8a2d3a] px-4 py-3.5 text-[#fff7f1]">
            <div className="flex items-center gap-3">
              <DropMark className="h-10 w-10 rounded-2xl" />
              <div>
                <p className="font-display text-lg font-semibold leading-none">Hemora Assistant</p>
                <p className="mt-1 flex items-center gap-1.5 text-[0.7rem] font-medium text-[#f4c8be]">
                  <Sparkles className="h-3 w-3" />
                  Blood donation guide · General info only
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="pretty-scroll flex-1 space-y-3 overflow-y-auto bg-[#fffaf5] p-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[86%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.82rem] leading-relaxed shadow-sm",
                    message.role === "user"
                      ? "rounded-br-md bg-wine text-[#fff7f1]"
                      : "rounded-bl-md border border-[#f0e2d8] bg-white text-[#3a2c2e]",
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    disabled={sending}
                    className="rounded-full border border-[#e9d5cc] bg-white px-3 py-1.5 text-left text-[0.72rem] font-semibold text-wine transition hover:border-coral hover:bg-coral-soft disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#f0e2d8] bg-white px-4 py-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-coral [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-coral [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-coral" />
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
          </div>

          <div className="border-t border-[#f0e2d8] bg-white px-3 pb-3 pt-2.5">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about blood donation…"
                maxLength={1000}
                disabled={sending}
                className="field-input !rounded-full !py-2.5 text-sm"
                aria-label="Message Hemora Assistant"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral text-white transition hover:bg-[#d84c3f] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 text-center text-[0.65rem] leading-snug text-muted-foreground">
              AI-generated general information — not a medical diagnosis. Consult a qualified
              healthcare professional for personal advice.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
