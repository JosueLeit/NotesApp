"use client";

import type { Category } from "@/types/api";

type Props = {
  categories: Array<Category & { note_count?: number }>;
  activeCategoryId: number | null; // null => All categories
  onSelect: (id: number | null) => void;
  allCount: number;
  onLogout?: () => void;
};

export function Sidebar({ categories, activeCategoryId, onSelect, allCount, onLogout }: Props) {
  return (
    <aside className="w-72 p-4 border-r border-black/5">
      <div className="flex items-center justify-between mt-10 mb-4">
        <div className="text-sm font-semibold text-[#88642A]">Categories</div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(null)}
        aria-current={activeCategoryId === null ? "page" : undefined}
        className={`w-full flex items-center justify-between rounded-xl px-3 py-2 mb-1 text-left cursor-pointer ${
          activeCategoryId === null ? "font-bold bg-black/5" : "hover:bg-black/5"
        }`}
      >
        <span>All categories</span>
        <span className="text-xs text-black/60">{allCount}</span>
      </button>

      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onSelect(c.id)}
          aria-current={activeCategoryId === c.id ? "page" : undefined}
          className={`w-full flex items-center justify-between rounded-xl px-3 py-2 mb-1 text-left cursor-pointer ${
            activeCategoryId === c.id ? "font-bold bg-black/5" : "hover:bg-black/5"
          }`}
        >
          <span className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
            {c.name}
          </span>
          {typeof c.note_count === "number" ? (
            <span className="text-xs text-black/60">{c.note_count}</span>
          ) : null}
        </button>
      ))}
    </aside>
  );
}
