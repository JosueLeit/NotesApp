"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { Note } from "@/types/api";

export function useNote(noteId: number) {
  return useQuery({
    queryKey: queryKeys.note(noteId),
    queryFn: () => apiFetch<Note>(`/notes/${noteId}`),
    enabled: Number.isFinite(noteId) && noteId > 0,
    staleTime: 5_000,
  });
}
