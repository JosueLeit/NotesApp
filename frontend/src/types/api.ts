export type Category = {
  id: number;
  name: string;
  color: string;
  note_count?: number;
};

export type Note = {
  id: number;
  title: string;
  content: string;
  category: number | null;
  category_name: string | null;
  category_color: string | null;
  updated_at: string;
};

export type NotesCount = { total: number };

export type AuthUser = {
  id: number;
  email: string;
};
