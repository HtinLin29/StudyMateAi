import { NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const noteId = body?.noteId as string | undefined;
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!noteId || !message) {
      return NextResponse.json(
        { error: "noteId and message are required." },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { data: note, error: noteError } = await supabase
      .from("notes")
      .select("id, content, title")
      .eq("id", noteId)
      .eq("user_id", user.id)
      .single();

    if (noteError || !note) {
      return NextResponse.json(
        { error: "Note not found or access denied." },
        { status: 404 }
      );
    }

    const { data: recentMessages } = await supabase
      .from("chat_messages")
      .select("role, content")
      .eq("note_id", noteId)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    const history = [...(recentMessages ?? [])].reverse();
    const historyText =
      history.length === 0
        ? "No prior messages."
        : history
            .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
            .join("\n");

    const prompt = `You are StudyMate AI, a helpful study assistant.

Answer the student's question using ONLY the note content below.
If the answer is not in the notes, clearly say that the information is not in the notes.
Keep answers clear and concise.

Note title: ${note.title}

Note content:
"""
${note.content || "(empty note)"}
"""

Recent conversation:
${historyText}

Student question:
${message}`;

    const reply = await generateText(prompt);

    const { error: userMsgError } = await supabase.from("chat_messages").insert({
      note_id: noteId,
      user_id: user.id,
      role: "user",
      content: message,
    });

    if (userMsgError) {
      return NextResponse.json(
        { error: `Failed to save user message: ${userMsgError.message}` },
        { status: 500 }
      );
    }

    const { data: assistantMessage, error: assistantMsgError } = await supabase
      .from("chat_messages")
      .insert({
        note_id: noteId,
        user_id: user.id,
        role: "assistant",
        content: reply,
      })
      .select("id, role, content")
      .single();

    if (assistantMsgError) {
      return NextResponse.json(
        {
          error: `Failed to save assistant message: ${assistantMsgError.message}`,
          reply,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      reply,
      message: assistantMessage,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate chat reply.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
