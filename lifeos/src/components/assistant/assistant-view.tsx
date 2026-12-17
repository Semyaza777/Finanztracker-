"use client";

import { ArrowUp, Bot } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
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
    { id: 0, role: "assistant", text: `Hallo${data.settings.name ? ` ${data.settings.name}` : ""}! Frag mich zu deinen Aufgaben, Finanzen, Gewohnheiten, Trainings und Zielen – oder lass mich eine Aufgabe anlegen.` },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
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
      replyText = "Die Aufgabe konnte leider nicht gespeichert werden. Bitte versuch es noch einmal.";
    }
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
      <MobileHeader title="Assistent" subtitle="Läuft lokal mit deinen Daten – noch ohne KI-Modell" back={{ href: "/profile", label: "Profil" }} />
      <div className="space-y-3 pb-40" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={cn("flex animate-fade-up items-end gap-2", m.role === "user" && "justify-end")}>
            {m.role === "assistant" && <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-white"><Bot className="size-4" /></span>}
            <p className={cn("max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-snug whitespace-pre-line", m.role === "user" ? "rounded-br-md bg-primary text-white" : "rounded-bl-md bg-card text-fg")}>{m.text}</p>
          </div>
        ))}
        {thinking && (
          <div className="flex items-end gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-white"><Bot className="size-4" /></span>
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-card px-4 py-3.5" aria-label="Assistent schreibt">
              {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-pulse rounded-full bg-muted" style={{ animationDelay: `${i * 150}ms` }} />)}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer sits directly above the tab bar */}
      <div className="fixed inset-x-0 bottom-[calc(52px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-bg/95 backdrop-blur-md">
        <div className="mx-auto max-w-2xl px-4 pt-2 pb-2 md:px-6">
          <div className="-mx-4 mb-2 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => void send(s)} disabled={thinking} className="min-h-9 shrink-0 rounded-full border border-line-strong px-3.5 text-[13px] text-muted active:bg-white/5 disabled:opacity-40">
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex items-center gap-2">
            <label htmlFor="assistant-input" className="sr-only">Nachricht</label>
            <input
              id="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nachricht schreiben …"
              autoComplete="off"
              enterKeyHint="send"
              className="h-11 flex-1 rounded-full border border-line bg-card px-4 text-base text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            />
            <button type="submit" disabled={!input.trim() || thinking} aria-label="Senden" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-opacity disabled:opacity-35">
              <ArrowUp className="size-5" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
