"use client";

import { Trash2 } from "lucide-react";
import { deleteProductAction } from "../actions";
import type { LanguageDictionary } from "../../../../../utils/languages";
import { useToast } from "../../../../../components/toast/toast-provider";

export function DeleteProductButton({
  productId,
  dict,
  sandboxMode = false,
}: {
  productId: string;
  dict: LanguageDictionary;
  sandboxMode?: boolean;
}) {
  const { toast } = useToast();

  return (
    <form
      action={deleteProductAction}
      onSubmit={(event) => {
        if (sandboxMode) {
          event.preventDefault();
          toast({ title: dict.demoSandbox.mutationToastTitle, description: dict.demoSandbox.mutationToastDescription });
          return;
        }
        if (!window.confirm(dict.productDetail.deleteProductConfirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="productId" value={productId} />
      <button
        type="submit"
        aria-label={dict.productDetail.deleteProductButton}
        className="flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-700 transition-colors duration-200 hover:bg-red-500/20 dark:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
        {dict.productDetail.deleteProductButton}
      </button>
    </form>
  );
}
