"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { Note } from "@/types/api";

export type NotePatch = Partial<Pick<Note, "title" | "content" | "category">>;

export function useUpdateNote(noteId: number) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (patch: NotePatch) =>
      apiFetch<Note>(`/notes/${noteId}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.note(noteId), updated);
      // Invalidate note lists + counts so the dashboard stays correct.
      qc.invalidateQueries({ queryKey: ["notes"] });
      qc.invalidateQueries({ queryKey: queryKeys.categories });
      qc.invalidateQueries({ queryKey: queryKeys.notesCount });
    },
  });
}
