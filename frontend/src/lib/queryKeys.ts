export const queryKeys = {
  me: ["auth", "me"] as const,
  categories: ["categories"] as const,
  notes: (categoryId: number | null) => ["notes", { categoryId }] as const,
  note: (id: number) => ["note", id] as const,
  notesCount: ["notes", "count"] as const,
};
