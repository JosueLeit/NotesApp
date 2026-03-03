"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { NotesCount } from "@/types/api";

export function useNotesCount() {
  return useQuery({
    queryKey: queryKeys.notesCount,
    queryFn: () => apiFetch<NotesCount>("/notes/count"),
    staleTime: 10_000,
  });
}
