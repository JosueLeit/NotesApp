"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { Note } from "@/types/api";

export function useNotes(categoryId: number | null) {
  return useQuery({
    queryKey: queryKeys.notes(categoryId),
    queryFn: () =>
      apiFetch<Note[]>(categoryId ? `/notes?category=${categoryId}` : "/notes"),
    staleTime: 10_000,
  });
}
