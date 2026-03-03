"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { hexToRgba } from "@/lib/custom";
import { formatLastEdited } from "@/lib/date";
import { useRouter, useParams } from "next/navigation";
import { CategorySelect } from "@/components/CategorySelect";
import { VoiceWidget } from "@/components/VoiceWidget";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useCategories } from "@/hooks/useCategories";
import { useNote } from "@/hooks/useNote";
import { useUpdateNote, type NotePatch } from "@/hooks/useUpdateNote";
import { useDebouncedCallback } from "@/hooks/useDebouncedCallback";
import type { Note } from "@/types/api";

export default function NoteEditorPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const noteId = Number(params.id);

  // auth guard (middleware handles most, this makes the client behavior deterministic)
  const me = useRequireAuth();

  const categories = useCategories();
  const noteQuery = useNote(noteId);
  const updateNote = useUpdateNote(noteId);

  const [note, setNote] = useState<Note | null>(null);
  const [localEditedAt, setLocalEditedAt] = useState<Date | null>(null);

  // Voice/dictation state
  const focusedFieldRef = useRef<"title" | "content">("content");
  const dictationFieldRef = useRef<"title" | "content" | null>(null);
  const dictationBaseRef = useRef<string>("");
  const dictatingRef = useRef<boolean>(false);
  const noteRef = useRef<Note | null>(null);

  useEffect(() => {
    if (noteQuery.data) setNote(noteQuery.data);
  }, [noteQuery.data]);

  useEffect(() => {
    noteRef.current = note;
  }, [note]);

  const { callback: debouncedSave, cancel: cancelSave } = useDebouncedCallback(
    async (patch: NotePatch) => {
      try {
        await updateNote.mutateAsync(patch);
        setLocalEditedAt(null);
      } catch {
        // keep local edits; user can continue typing
      }
    },
    600
  );

  function scheduleSave(patch: NotePatch) {
    setNote((prev) => (prev ? { ...prev, ...patch } : prev));
    setLocalEditedAt(new Date());
    debouncedSave(patch);
  }

  function resetDictationSession() {
    dictatingRef.current = false;
    dictationBaseRef.current = "";
    dictationFieldRef.current = null;
  }

  function applyDictationText(transcript: string) {
    const field = focusedFieldRef.current;
    const current = field === "title" ? noteRef.current?.title ?? "" : noteRef.current?.content ?? "";

    // If dictation was started on a different field, reset automatically
    if (dictationFieldRef.current && dictationFieldRef.current !== field) resetDictationSession();

    if (!dictatingRef.current) {
      dictatingRef.current = true;
      dictationFieldRef.current = field;
      dictationBaseRef.current = current;
    }

    const nextValue = `${dictationBaseRef.current}${dictationBaseRef.current ? " " : ""}${transcript}`.trimStart();

    if (field === "title") scheduleSave({ title: nextValue });
    else scheduleSave({ content: nextValue });
  }

  function resetVoiceSession() {
    resetDictationSession();
  }

  useEffect(() => {
    return () => cancelSave();
  }, [cancelSave]);

  const bgColor = useMemo(() => note?.category_color || "#FFFFFF", [note]);

  if (me.isLoading || noteQuery.isLoading) return <div className="p-6">Loading...</div>;
  if (me.isError) return null; // redirected
  if (noteQuery.isError) {
    router.replace("/");
    return null;
  }
  if (!note) return <div className="p-6">Loading...</div>;

  const lastEditedLabel = localEditedAt
    ? formatLastEdited(localEditedAt.toISOString())
    : formatLastEdited(note.updated_at);

  const categoryOptions = (categories.data || []).map((c) => ({ id: c.id, name: c.name, color: c.color }));

  return (
    <div className="min-h-screen pt-6 p-10">
      <div className="flex items-center justify-between mb-4">
        <CategorySelect
          categories={categoryOptions}
          value={note.category}
          onChange={(categoryId) => {
            scheduleSave({ category: categoryId });
          }}
        />

        <button
          type="button"
          onClick={() => router.push("/")}
          className="px-3 py-2 text-sm cursor-pointer"
          aria-label="Close note"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#88642A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div
        className="bg-white/80 rounded-2xl p-5 border-3"
        style={{
          borderColor: bgColor,
          backgroundColor: note.category_color ? hexToRgba(note.category_color, 0.5) : "white",
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h1></h1>
          <div className="text-sm text-gray-700 px-3 py-2">Last Edited: {lastEditedLabel}</div>
        </div>

        <input
          className="w-full text-2xl font-semibold outline-none bg-transparent mb-3 placeholder:text-black font-inria"
          placeholder="Note Title"
          value={note.title}
          onChange={(e) => scheduleSave({ title: e.target.value })}
          onFocus={() => {
            resetVoiceSession();
            focusedFieldRef.current = "title";
          }}
        />

        <textarea
          className="w-full min-h-[55vh] outline-none bg-transparent resize-none text-base placeholder:text-black"
          placeholder="Pour your heart out..."
          value={note.content}
          onChange={(e) => scheduleSave({ content: e.target.value })}
          onFocus={() => {
            resetVoiceSession();
            focusedFieldRef.current = "content";
          }}
        />

        <VoiceWidget
          onTranscript={(t) => applyDictationText(t)}
          onStop={() => resetDictationSession()}
        />
      </div>
    </div>
  );
}
