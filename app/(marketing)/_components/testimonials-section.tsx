import { UserRound } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";

export function TestimonialsSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-[3.75rem]">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.marketing.testimonials.title}</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.marketing.testimonials.subtitle}</p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dict.marketing.testimonials.items.map((testimonial) => (
          <Card key={testimonial.name} className="flex flex-col">
            <p className="flex-1 text-sm text-slate-700 dark:text-slate-300">&ldquo;{testimonial.quote}&rdquo;</p>
            <div className="mt-6 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60">
                <UserRound className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{testimonial.name}</p>
                <p className="text-xs text-slate-500">
                  {testimonial.title} · {testimonial.company}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
