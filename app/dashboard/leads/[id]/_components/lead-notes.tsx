"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, MessageSquarePlus, TriangleAlert } from "lucide-react";
import { addLeadNoteAction, INITIAL_ADD_NOTE_STATE } from "../actions";
import type { LanguageDictionary, Locale } from "../../../../../utils/languages";

interface NoteItem {
  id: string;
  body: string;
  createdAt: Date;
  authorName: string;
}

export function LeadNotes({
  leadId,
  notes,
  dict,
  locale,
}: {
  leadId: string;
  notes: NoteItem[];
  dict: LanguageDictionary;
  locale: Locale;
}) {
  const boundAction = addLeadNoteAction.bind(null, leadId);
  const [state, formAction, isPending] = useActionState(boundAction, INITIAL_ADD_NOTE_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  const dateFormatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="space-y-4">
      <form ref={formRef} action={formAction} className="space-y-2">
        <textarea
          name="body"
          required
          rows={3}
          placeholder={dict.leadDetail.notesPlaceholder}
          className="w-full resize-none rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30"
        />
        {state.status === "error" && (
          <div className="flex items-center gap-2 text-xs text-red-400">
            <TriangleAlert className="h-3.5 w-3.5" />
            {state.errorMessage}
          </div>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquarePlus className="h-4 w-4" />}
          {dict.leadDetail.addNoteButton}
        </button>
      </form>

      {notes.length === 0 ? (
        <p className="text-sm text-slate-600">{dict.leadDetail.notesEmpty}</p>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.id} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
              <p className="text-sm text-slate-200">{note.body}</p>
              <p className="mt-2 text-xs text-slate-500">
                {note.authorName} · {dateFormatter.format(note.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
