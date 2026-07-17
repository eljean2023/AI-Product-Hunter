"use client";

import { Trash2 } from "lucide-react";
import { deleteProductFromListAction } from "../actions";
import type { LanguageDictionary } from "../../../../utils/languages";

export function DeleteProductRowButton({ productId, dict }: { productId: string; dict: LanguageDictionary }) {
  return (
    <form
      action={deleteProductFromListAction}
      onSubmit={(event) => {
        if (!window.confirm(dict.productDetail.deleteProductConfirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="productId" value={productId} />
      <button
        type="submit"
        aria-label={dict.productDetail.deleteProductButton}
        title={dict.productDetail.deleteProductButton}
        className="rounded-lg p-1.5 text-red-600 transition-colors duration-200 hover:bg-red-500/10 dark:text-red-400"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}
