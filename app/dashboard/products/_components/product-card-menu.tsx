"use client";

import { useEffect, useRef, useState } from "react";
import { MoreVertical, Trash2 } from "lucide-react";
import { deleteProductFromListAction } from "../actions";
import type { LanguageDictionary } from "../../../../utils/languages";

// Admin-only actions for a product card — replaces the old table's dedicated Actions column
// with a menu tucked into the card corner, so the card itself stays focused on the opportunity
// data rather than reading like an admin row.
export function ProductCardMenu({ productId, dict }: { productId: string; dict: LanguageDictionary }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative" onClick={(e) => e.preventDefault()}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Product actions"
        className="rounded-lg p-1.5 text-stone-400 transition-colors duration-200 hover:bg-stone-100 hover:text-stone-600 dark:hover:bg-stone-800 dark:hover:text-stone-300"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-10 mt-1 w-40 rounded-xl border border-stone-200 bg-white p-1 shadow-lg dark:border-stone-800 dark:bg-stone-900">
          <form
            action={deleteProductFromListAction}
            onSubmit={(event) => {
              if (!window.confirm(dict.productDetail.deleteProductConfirm)) event.preventDefault();
            }}
          >
            <input type="hidden" name="productId" value={productId} />
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-red-600 transition-colors duration-200 hover:bg-red-500/10 dark:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {dict.productDetail.deleteProductButton}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
