"use client";

import { formatNoteDate } from "@/lib/date";
import { hexToRgba } from "@/lib/custom";
import type { Note } from "@/types/api";

export function NoteCard({ note, onOpen }: { note: Note; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="text-left rounded-lg border p-4 cursor-pointer"
      style={{
        background: note.category_color ? hexToRgba(note.category_color, 0.5) : "",
        border: note.category_color ? `3px solid ${note.category_color}` : "",
      }}
    >
      <div className="flex items-center gap-3 text-xs mb-2">
        <span className="font-bold">{formatNoteDate(note.updated_at)}</span>
        <span className="flex items-center gap-2">{note.category_name}</span>
      </div>

      <div className="font-inria font-bold text-xl line-clamp-1 mb-1">
        {note.title?.trim() || "Note Title"}
      </div>

      <div className="text-sm line-clamp-4">{note.content?.trim() || "Note content..."}</div>
    </button>
  );
}
