"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { Note } from "@/types/api";

export function useCreateNote() {
  return useMutation({
    mutationFn: () => apiFetch<Note>("/notes/new", { method: "POST", body: "{}" }),
  });
}
