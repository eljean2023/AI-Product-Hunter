"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, MessageSquarePlus, TriangleAlert } from "lucide-react";
import { addProductNoteAction } from "../actions";
import { INITIAL_ADD_NOTE_STATE } from "../product-note-state";
import { formatInTimeZone } from "../../../../../lib/datetime/timezone";
import type { LanguageDictionary, Locale } from "../../../../../utils/languages";
import { useToast } from "../../../../../components/toast/toast-provider";

interface NoteItem {
  id: string;
  body: string;
  createdAt: Date;
  authorName: string;
}

export function ProductNotes({
  productId,
  notes,
  dict,
  locale,
  timeZone,
  sandboxMode = false,
}: {
  productId: string;
  notes: NoteItem[];
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
  sandboxMode?: boolean;
}) {
  const boundAction = addProductNoteAction.bind(null, productId);
  const [state, formAction, isPending] = useActionState(boundAction, INITIAL_ADD_NOTE_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  return (
    <div className="space-y-4">
      <form
        ref={formRef}
        action={formAction}
        className="space-y-2"
        onSubmit={(event) => {
          if (!sandboxMode) return;
          event.preventDefault();
          toast({ title: dict.demoSandbox.mutationToastTitle, description: dict.demoSandbox.mutationToastDescription });
        }}
      >
        <textarea
          name="body"
          required
          rows={3}
          placeholder={dict.productDetail.notesPlaceholder}
          className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
        />
        {state.status === "error" && (
          <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
            <TriangleAlert className="h-3.5 w-3.5" />
            {state.errorMessage}
          </div>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquarePlus className="h-4 w-4" />}
          {dict.productDetail.addNoteButton}
        </button>
      </form>

      {notes.length === 0 ? (
        <p className="text-sm text-slate-400 dark:text-slate-600">{dict.productDetail.notesEmpty}</p>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-sm text-slate-800 dark:text-slate-200">{note.body}</p>
              <p className="mt-2 text-xs text-slate-500">
                {note.authorName} · {formatInTimeZone(note.createdAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
