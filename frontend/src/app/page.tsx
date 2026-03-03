"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ensureCsrfCookie, apiFetch } from "@/lib/api";
import { Sidebar } from "@/components/Sidebar";
import { NoteCard } from "@/components/NoteCard";
import { useRouter } from "next/navigation";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useCategories } from "@/hooks/useCategories";
import { useNotes } from "@/hooks/useNotes";
import { useNotesCount } from "@/hooks/useNotesCount";
import { useCreateNote } from "@/hooks/useCreateNote";

export default function DashboardPage() {
  const router = useRouter();
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);

  const me = useRequireAuth();
  const categories = useCategories();
  const notes = useNotes(activeCategoryId);
  const notesCount = useNotesCount();
  const createNote = useCreateNote();

  // Ensure CSRF cookie exists once on boot (needed for session-auth mutating calls)
  useEffect(() => {
    ensureCsrfCookie().catch(() => {});
  }, []);

  async function onNewNote() {
    const created = await createNote.mutateAsync();
    router.push(`/notes/${created.id}`);
  }

  async function handleLogout() {
    try {
      await apiFetch("/auth/logout", { method: "POST", body: "{}" });
    } catch {}
    router.push("/login");
  }

  if (me.isLoading) return <div className="p-6">Loading...</div>;
  if (me.isError) return null; // redirected by hook

  return (
    <div className="h-screen flex">
      <Sidebar
        categories={categories.data || []}
        activeCategoryId={activeCategoryId}
        onSelect={setActiveCategoryId}
        allCount={notesCount.data?.total || 0}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-6">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-xl font-semibold"></h1>
          <button
            onClick={onNewNote}
            disabled={createNote.isPending}
            className="rounded-full text-[#957139] border border-[#957139] font-bold cursor-pointer px-4 py-2 text-sm hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            + New Note
          </button>
        </div>

        {notes.isLoading ? (
          <div className="p-6">Loading notes...</div>
        ) : (notes.data?.length || 0) === 0 ? (
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-center">
              <div className="relative w-40 h-40 mx-auto">
                <Image
                  src="/images/blank_page.png"
                  alt="Empty Notes"
                  fill
                  className="object-none"
                  priority
                />
              </div>
              <p className="text-[#88642A] text-xl font-semibold mt-4">
                I'm just here waiting for your charming notes...
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {notes.data!.map((n) => (
              <NoteCard key={n.id} note={n} onOpen={() => router.push(`/notes/${n.id}`)} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
