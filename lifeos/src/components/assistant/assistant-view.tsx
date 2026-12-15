"use client";

import { Bot, Info, SendHorizonal, User } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/cn";
import { SUGGESTIONS, reply } from "@/lib/assistant";
import { useLifeOSData } from "@/store/lifeos-store";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
}

let nextId = 1;

export function AssistantView() {
  const { data, today, create } = useLifeOSData();
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "assistant", text: `Hi${data.settings.name ? ` ${data.settings.name}` : ""}! I can answer questions about your tasks, finances, habits, workouts and goals, and add tasks for you.` },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, thinking]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || thinking) return;
    setInput("");
    setMessages((m) => [...m, { id: nextId++, role: "user", text: content }]);
    setThinking(true);
    const answer = reply(content, data, today);
    let replyText = answer.text;
    try {
      if (answer.createTask) await create("tasks", answer.createTask);
    } catch {
      replyText = "Sorry, I couldn't save that task. Please try again.";
    }
    // Short pause so the reply feels conversational.
    await new Promise((r) => setTimeout(r, 350));
    setMessages((m) => [...m, { id: nextId++, role: "assistant", text: replyText }]);
    setThinking(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  return (
    <>
      <PageHeader title="AI Assistant" description="Ask questions about your life data in plain language." />
      <Card className="flex h-[calc(100dvh-14rem)] min-h-[420px] flex-col lg:h-[calc(100dvh-13rem)]">
        <div className="flex items-start gap-2 border-b border-slate-100 px-5 py-3 text-xs text-slate-500">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Runs locally on your data, with no external AI service yet. A language model can be connected in a later step.
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={cn("flex animate-fade-up gap-3", m.role === "user" && "flex-row-reverse")}>
              <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", m.role === "user" ? "bg-slate-200 text-slate-600" : "bg-navy-900 text-white")}>
                {m.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
              </div>
              <p className={cn("max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line", m.role === "user" ? "bg-royal-600 text-white" : "bg-slate-100 text-navy-900")}>{m.text}</p>
            </div>
          ))}
          {thinking && (
            <div className="flex gap-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-navy-900 text-white"><Bot className="size-4" /></div>
              <div className="flex items-center gap-1 rounded-2xl bg-slate-100 px-4 py-3" aria-label="Assistant is typing">
                {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-pulse rounded-full bg-slate-400" style={{ animationDelay: `${i * 150}ms` }} />)}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="border-t border-slate-100 p-3 sm:p-4">
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => void send(s)} disabled={thinking} className="shrink-0 rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-600 transition-colors hover:border-royal-200 hover:bg-royal-50 hover:text-royal-700 disabled:opacity-50">
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex gap-2">
            <label htmlFor="assistant-input" className="sr-only">Message</label>
            <input
              id="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your tasks, money, habits…"
              autoComplete="off"
              className="h-11 flex-1 rounded-xl border border-slate-200 px-4 text-sm focus:border-royal-600 focus:ring-3 focus:ring-royal-100 focus:outline-none"
            />
            <Button type="submit" className="h-11" disabled={!input.trim() || thinking} aria-label="Send message">
              <SendHorizonal className="size-4" />
            </Button>
          </form>
        </div>
      </Card>
    </>
  );
}
