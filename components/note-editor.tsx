"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrainCircuit, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/components/i18n-provider";
import { DeleteNoteButton } from "@/components/delete-note-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type NoteEditorProps = {
  note: {
    id: string;
    title: string;
    content: string;
    subjectId: string;
  };
  initialMessages: Message[];
  hasQuizzes: boolean;
};

function ThinkingDots({ label }: { label: string }) {
  return (
    <div className="mr-auto flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
      <span className="flex gap-1">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/80 [animation-delay:-0.2s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/80 [animation-delay:-0.1s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/80" />
      </span>
      {label}
    </div>
  );
}

export function NoteEditor({
  note,
  initialMessages,
  hasQuizzes,
}: NoteEditorProps) {
  const router = useRouter();
  const { t } = useI18n();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [chatInput, setChatInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
    "idle"
  );
  const [chatting, setChatting] = useState(false);

  const suggestions = [
    t("note.suggestion1"),
    t("note.suggestion2"),
    t("note.suggestion3"),
  ];

  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
    setMessages(initialMessages);
  }, [note.id, note.title, note.content, initialMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatting]);

  async function handleSave(options?: { silent?: boolean }) {
    setSaving(true);
    setSaveStatus("saving");
    const supabase = createClient();
    const nextTitle = title.trim() || t("note.untitled");
    const { error: saveError } = await supabase
      .from("notes")
      .update({
        title: nextTitle,
        content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", note.id);

    setSaving(false);

    if (saveError) {
      setSaveStatus("idle");
      toast.error(t("toast.failedSave"), { description: saveError.message });
      return;
    }

    setSaveStatus("saved");
    if (!options?.silent) {
      toast.success(t("toast.noteSaved"));
    }
    router.refresh();
    window.setTimeout(() => setSaveStatus("idle"), 2000);
  }

  async function handleBlurSave() {
    if (content === note.content && title === note.title) return;
    await handleSave({ silent: true });
  }

  async function sendMessage(userMessage: string) {
    if (!userMessage.trim() || chatting) return;

    setChatting(true);
    const optimisticId = `temp-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: optimisticId, role: "user", content: userMessage },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteId: note.id,
          message: userMessage,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
        toast.error(t("toast.failedChat"), {
          description: data.error ?? "Gemini could not respond.",
        });
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: data.message?.id ?? `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply ?? "No response.",
        },
      ]);
      router.refresh();
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      toast.error(t("toast.failedChat"));
    } finally {
      setChatting(false);
    }
  }

  async function handleChat(e: React.FormEvent) {
    e.preventDefault();
    const userMessage = chatInput.trim();
    if (!userMessage) return;
    setChatInput("");
    await sendMessage(userMessage);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-col gap-3 border-b px-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleBlurSave}
          className="min-w-0 flex-1 border-none bg-transparent px-0 text-base font-semibold shadow-none focus-visible:ring-2 focus-visible:ring-ring sm:max-w-md sm:text-lg"
          placeholder={t("note.untitled")}
          aria-label="Note title"
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-[4.5rem] text-xs text-muted-foreground">
            {saveStatus === "saving"
              ? t("common.saving")
              : saveStatus === "saved"
                ? t("common.saved")
                : ""}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="min-h-11 sm:min-h-9"
            onClick={() => handleSave()}
            disabled={saving}
          >
            <Save className="h-4 w-4" />
            {saving ? t("common.saving") : t("common.save")}
          </Button>
          <Button asChild variant="secondary" size="sm" className="min-h-11 sm:min-h-9">
            <Link href={`/note/${note.id}/quiz`}>
              <BrainCircuit className="h-4 w-4" />
              {t("note.quiz")}
            </Link>
          </Button>
          <DeleteNoteButton
            noteId={note.id}
            noteTitle={title.trim() || note.title}
            subjectId={note.subjectId}
          />
        </div>
      </div>

      {!hasQuizzes && (
        <div className="flex flex-col gap-2 border-b border-primary/20 bg-primary/5 px-3 py-2 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
          <p className="text-muted-foreground">{t("note.firstQuiz")}</p>
          <Button asChild size="sm" variant="outline" className="min-h-11 w-full sm:min-h-9 sm:w-auto">
            <Link href={`/note/${note.id}/quiz`}>{t("note.generateQuiz")}</Link>
          </Button>
        </div>
      )}

      {/* Mobile: tabs */}
      <Tabs
        defaultValue="notes"
        className="flex min-h-0 flex-1 flex-col px-3 pt-3 md:hidden"
      >
        <TabsList>
          <TabsTrigger value="notes" className="min-h-11">
            {t("note.notes")}
          </TabsTrigger>
          <TabsTrigger value="chat" className="min-h-11">
            {t("note.chat")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="notes" className="mt-3 flex min-h-0 flex-1 flex-col">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleBlurSave}
            placeholder={t("note.placeholder")}
            className="min-h-[50vh] flex-1 resize-none border bg-card/40 p-3 shadow-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </TabsContent>
        <TabsContent value="chat" className="mt-3 flex min-h-0 flex-1 flex-col pb-3">
          <div className="mb-3 flex min-h-[40vh] flex-1 flex-col space-y-3 overflow-y-auto rounded-md border bg-card/40 p-3">
            {messages.length === 0 && !chatting ? (
              <div className="flex h-full flex-col justify-center gap-4 p-2">
                <p className="text-sm text-muted-foreground">
                  {t("note.emptyChat")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => sendMessage(suggestion)}
                      className="min-h-11 rounded-full border border-border bg-background px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap",
                    message.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "mr-auto bg-muted text-foreground"
                  )}
                >
                  {message.content}
                </div>
              ))
            )}
            {chatting && <ThinkingDots label={t("note.thinking")} />}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleChat} className="flex gap-2">
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={t("note.askPlaceholder")}
              disabled={chatting}
              className="min-h-11"
            />
            <Button
              type="submit"
              className="min-h-11 shrink-0"
              disabled={chatting || !chatInput.trim()}
            >
              {chatting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t("note.send")
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      {/* Desktop: side by side */}
      <div className="hidden min-h-0 flex-1 md:grid md:grid-cols-2">
        <div className="flex min-h-0 flex-col border-r p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("note.notes")}
          </p>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleBlurSave}
            placeholder={t("note.placeholder")}
            className="min-h-0 flex-1 resize-none border-none bg-transparent p-0 shadow-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex min-h-0 flex-col p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("note.chat")}
          </p>
          <div className="mb-3 flex min-h-0 flex-1 flex-col space-y-3 overflow-y-auto rounded-md border bg-card/40 p-3">
            {messages.length === 0 && !chatting ? (
              <div className="flex h-full flex-col justify-center gap-4 p-2">
                <p className="text-sm text-muted-foreground">
                  {t("note.emptyChat")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => sendMessage(suggestion)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap",
                    message.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "mr-auto bg-muted text-foreground"
                  )}
                >
                  {message.content}
                </div>
              ))
            )}
            {chatting && <ThinkingDots label={t("note.thinking")} />}
          </div>
          <Separator className="mb-3" />
          <form onSubmit={handleChat} className="flex gap-2">
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={t("note.askPlaceholder")}
              disabled={chatting}
            />
            <Button type="submit" disabled={chatting || !chatInput.trim()}>
              {chatting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t("note.send")
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
