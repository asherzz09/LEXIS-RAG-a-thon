"use client";

import React, { useState, useRef, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "./Providers";
import { Send, Wrench, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { EASE_EDITORIAL } from "./Motion";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  tools_used?: string[];
  animate?: boolean;
}

const QUICK_PROMPTS = [
  "How many classes have I attended from the beginning of the semester?",
  "What is my IA-2 exam schedule and syllabus?",
  "What are the BST fees, scholarships & BSAT admission process?",
  "What are my marks in AI Foundation and Java?",
  "When is my next long holiday (3+ days)?",
];

function renderMarkdownLite(text: string, showCursor = false) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const isLastLine = i === lines.length - 1;
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((seg, idx) => {
      if (seg.startsWith("**") && seg.endsWith("**")) {
        return (
          <strong key={idx} className="font-semibold text-primary">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      if (seg.startsWith("`") && seg.endsWith("`")) {
        return (
          <code
            key={idx}
            className="font-mono text-[12px] bg-[#F6F3EC] border border-secondary/70 px-1.5 py-0.5 rounded text-primary"
          >
            {seg.slice(1, -1)}
          </code>
        );
      }
      return <span key={idx}>{seg}</span>;
    });

    const cursorEl = showCursor && isLastLine ? (
      <span className="inline-block w-[2px] h-3.5 bg-accent align-middle ml-0.5 animate-pulse" />
    ) : null;

    if (line.trim().startsWith("- ") || line.trim().startsWith("• ")) {
      return (
        <div key={i} className="flex gap-2 pl-2 py-0.5 text-sm leading-relaxed">
          <span className="text-accent select-none">•</span>
          <span>
            {parts}
            {cursorEl}
          </span>
        </div>
      );
    }
    if (line.trim() === "") {
      return <div key={i} className="h-2" />;
    }
    return (
      <p key={i} className="text-sm leading-relaxed">
        {parts}
        {cursorEl}
      </p>
    );
  });
}

function TypewriterMessage({
  content,
  animate,
  onTick,
}: {
  content: string;
  animate?: boolean;
  onTick?: () => void;
}) {
  const hasAnimatedRef = useRef(!animate);
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  const [shownLen, setShownLen] = useState(animate ? 0 : content.length);
  const done = shownLen >= content.length;

  useEffect(() => {
    if (hasAnimatedRef.current) {
      setShownLen(content.length);
      return;
    }
    let idx = 0;
    const step = content.length > 350 ? 4 : 2;
    const timer = setInterval(() => {
      idx = Math.min(content.length, idx + step);
      setShownLen(idx);
      onTickRef.current?.();
      if (idx >= content.length) {
        hasAnimatedRef.current = true;
        clearInterval(timer);
      }
    }, 14);
    return () => clearInterval(timer);
  }, [content]);

  return <>{renderMarkdownLite(content.slice(0, shownLen), !done)}</>;
}

function LexisThinkingBubble() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
      className="flex items-start gap-2.5"
    >
      <div className="w-7 h-7 rounded-lg bg-primary text-secondary flex items-center justify-center text-xs font-bold shrink-0 border border-secondary/50 shadow-sm">
        L
      </div>
      <div className="bg-[#FFFDF9] border border-secondary/80 rounded-2xl rounded-tl-sm px-4 py-3 shadow-card flex items-center gap-3">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: dot * 0.15,
                ease: "easeInOut",
              }}
              className="w-1.5 h-1.5 rounded-full bg-accent inline-block"
            />
          ))}
        </div>
        <span className="text-xs font-medium text-primary/80">
          Lexis is thinking…
        </span>
      </div>
    </motion.div>
  );
}

export function CopilotPanel({ compact = false }: { compact?: boolean }) {
  const { student } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !student || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setSending(true);

    const startedAt = Date.now();
    try {
      const res = await apiFetch<{ reply: string; tools_used: string[] }>(
        "/api/chat",
        student.usn,
        {
          method: "POST",
          body: JSON.stringify({
            message: trimmed,
            history: messages.map((m) => ({ role: m.role, content: m.content })),
          }),
        }
      );
      const elapsed = Date.now() - startedAt;
      if (elapsed < 3000) {
        await new Promise((r) => setTimeout(r, 3000 - elapsed));
      }
      setMessages([
        ...nextHistory,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          tools_used: res.tools_used || [],
          animate: true,
        },
      ]);
    } catch (err: any) {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 3000) {
        await new Promise((r) => setTimeout(r, 3000 - elapsed));
      }
      setMessages([
        ...nextHistory,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: `Unable to reach Lexis backend: ${err.message}`,
          tools_used: [],
          animate: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border border-border rounded-xl2 overflow-hidden shadow-card">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-border bg-[#F8FAFC] dark:bg-[#162235] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#0D1B35] text-white flex items-center justify-center font-bold text-sm shadow-sm">
            L
          </div>
          <div>
            <h3 className="text-base font-bold text-primary dark:text-[#F8FAFC] flex items-center gap-1.5">
              Lexis
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-[#E2E8F0] dark:bg-[#1E2B3E] text-[#0D1B35] dark:text-[#93C5FD] border border-border">
                AI
              </span>
            </h3>
            <p className="text-[11px] text-muted">
              Scoped to {student?.name} ·{" "}
              <span className="font-mono">{student?.usn}</span> · {student?.section}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg border border-border bg-white dark:bg-[#111A29] text-primary dark:text-[#F8FAFC] flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#273E5F] dark:text-[#93C5FD]" />
          BST Records
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
            className="space-y-4 py-3"
          >
            <div className="p-4 rounded-xl bg-[#F4F6FA] border border-border">
              <p className="text-sm text-primary leading-relaxed">
                Hi <span className="font-semibold">{student?.name.split(" ")[0]}</span>, I&apos;m{" "}
                <span className="font-semibold text-[#0D1B35]">Lexis</span> — your BST academic assistant.
                Ask me about your attendance, IA-1 marks, IA-2 exam schedule &amp; syllabus,
                pending assignments, {student?.section} timetable, or holidays.
              </p>
            </div>
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-muted">
                Suggested queries
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((qp) => (
                  <motion.button
                    key={qp}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => sendMessage(qp)}
                    className="text-left text-xs px-3 py-2 rounded-xl border border-secondary/80 bg-white text-primary hover:bg-[#F7F1E3] transition-colors shadow-sm"
                  >
                    {qp}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {messages.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
            className={`flex flex-col ${
              m.role === "user" ? "items-end" : "items-start"
            }`}
          >
            {m.role === "assistant" && m.tools_used && m.tools_used.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-1.5 pl-9">
                {m.tools_used.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md border border-secondary/70 bg-[#F6F3EC] text-primary"
                  >
                    <Wrench className="w-2.5 h-2.5 text-accent" strokeWidth={1.75} />
                    {t}
                  </span>
                ))}
              </div>
            )}

            <div className={`flex items-start gap-2.5 max-w-[92%] ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              {m.role === "assistant" && (
                <div className="w-7 h-7 rounded-lg bg-primary text-secondary flex items-center justify-center text-xs font-bold shrink-0 border border-secondary/50 mt-0.5">
                  L
                </div>
              )}
              <div
                className={`rounded-2xl px-4 py-3 ${
                  m.role === "user"
                    ? "bg-primary text-white text-sm rounded-tr-sm shadow-sm"
                    : "bg-white border border-border text-primary rounded-tl-sm shadow-card"
                }`}
              >
                {m.role === "user" ? (
                  m.content
                ) : (
                  <TypewriterMessage
                    content={m.content}
                    animate={m.animate}
                    onTick={scrollToBottom}
                  />
                )}
              </div>
            </div>
          </motion.div>
        ))}

        <AnimatePresence>{sending && <LexisThinkingBubble />}</AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {!compact && messages.length > 0 && (
        <div className="px-5 py-2 border-t border-border bg-[#F6F3EC]/70 flex gap-2 overflow-x-auto">
          {QUICK_PROMPTS.slice(0, 3).map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => sendMessage(qp)}
              className="whitespace-nowrap text-[11px] px-2.5 py-1 rounded-lg border border-secondary/80 bg-white text-primary hover:bg-[#F7F1E3] transition-colors"
            >
              {qp}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 border-t border-border bg-white flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Lexis about attendance, IA-2, marks, syllabus…"
          className="flex-1 px-3.5 py-2.5 text-sm bg-[#F6F3EC] border border-border rounded-xl text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-medium inline-flex items-center gap-1.5 hover:bg-bst-blue disabled:opacity-50 transition-colors"
        >
          <Send className="w-4 h-4" strokeWidth={1.5} />
          Send
        </button>
      </form>
    </div>
  );
}
