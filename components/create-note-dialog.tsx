"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateNoteDialog({
  subjectId,
  triggerLabel,
  variant = "default",
}: {
  subjectId: string;
  triggerLabel?: string;
  variant?: "default" | "outline";
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error(t("toast.mustLogin"));
      setLoading(false);
      return;
    }

    const { data, error: insertError } = await supabase
      .from("notes")
      .insert({
        title: title.trim(),
        content: "",
        subject_id: subjectId,
        user_id: user.id,
      })
      .select("id")
      .single();

    setLoading(false);

    if (insertError) {
      toast.error(insertError.message);
      return;
    }

    toast.success(t("toast.noteCreated"));
    setTitle("");
    setOpen(false);
    router.push(`/note/${data.id}`);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          {triggerLabel ?? t("subject.newNote")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleCreate}>
          <DialogHeader>
            <DialogTitle>{t("subject.newNote")}</DialogTitle>
            <DialogDescription>{t("subject.notesIn")}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="note-title">{t("subject.name")}</Label>
              <Input
                id="note-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Chapter 1"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading || !title.trim()}>
              {loading ? t("common.creating") : t("common.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
