"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Category = {
  id: number;
  name: string;
  color: string; // hex like #FDE047
};

export function CategorySelect({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: number | null;
  onChange: (categoryId: number) => void;
}) {
  const selected = useMemo(
    () => categories.find((c) => c.id === value) ?? categories[0],
    [categories, value]
  );

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  if (!selected) return null;

  return (
    <div ref={rootRef} className="relative w-full max-w-[300px]">
      {/* Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="
          w-full
          flex items-center justify-between
          rounded-lg
          border border-[#957139]
          bg-transparent
          px-4 py-3
          shadow-[0_1px_0_rgba(0,0,0,0.03)]
          focus:outline-none focus:ring-2 focus:ring-[#957139]/30
        "
      >
        <div className="flex items-center gap-4">
          {/* Left dot */}
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: selected.color }}
          />
          <span className="text-[14px] leading-none text-black">
            {selected.name}
          </span>
        </div>

        {/* Chevron */}
        <svg
          width="17"
          height="11"
          viewBox="0 0 34 22"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={open ? "rotate-180 transition" : "transition"}
        >
          <path
            d="M3 3L17 18L31 3"
            stroke="#957139"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="
            absolute z-50 w-full
            rounded-md
            bg-[#FAF1E3]
            shadow-lg
            overflow-hidden
          "
        >
          {categories.map((c) => {
            const isActive = c.id === selected.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onChange(c.id);
                  setOpen(false);
                }}
                className="
                  w-full px-4 py-3
                  flex items-center gap-4 text-left
                  hover:bg-[#957139]/10
                "
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
                <span
                  className={
                    isActive
                      ? "text-[14px] font-semibold text-black"
                      : "text-[14px] text-black"
                  }
                >
                  {c.name}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}