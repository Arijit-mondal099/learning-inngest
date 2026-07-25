"use client";

import { Suspense, useCallback } from "react";
import { Bot, Sparkles, Loader2 } from "lucide-react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/time";
import { QuestionCard } from "@/components/question-card";
import { PaginationBar } from "@/components/pagination-bar";
import { useQuestions } from "@/lib/queries/questions";

type Filter = "all" | "unanswered" | "ai-answered";
type Sort = "newest" | "votes" | "popular";

const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Unanswered", value: "unanswered" },
  { label: "AI Answered", value: "ai-answered" },
];

const SORTS: { label: string; value: Sort }[] = [
  { label: "Newest", value: "newest" },
  { label: "Votes", value: "votes" },
  { label: "Popular", value: "popular" },
];

function QuestionsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const page = parseInt(searchParams.get("page") || "1") || 1;
  const filter = (searchParams.get("filter") as Filter) || "all";
  const sort = (searchParams.get("sort") as Sort) || "newest";

  const { data, isLoading, error } = useQuestions(page, filter, sort);

  const questions = data?.data?.questions ?? [];
  const pagination = data?.data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;

  const setParams = useCallback(
    (updates: Record<string, string>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      router.push(`${pathname}?${next.toString()}`);
    },
    [searchParams, router, pathname],
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Questions</h1>
        <span className="text-sm text-muted-foreground">
          {pagination?.total ?? 0} question{pagination?.total !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Filter + Sort bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {/* Filter tabs */}
        <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setParams({ filter: f.value, page: "1" })}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                filter === f.value
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.value === "ai-answered" && <Bot className="size-3.5" />}
              {f.value === "unanswered" && <Sparkles className="size-3.5" />}
              {f.label}
            </button>
          ))}
        </div>

        {/* Sort toggle */}
        <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
          {SORTS.map((s) => (
            <button
              key={s.value}
              onClick={() => setParams({ sort: s.value, page: "1" })}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                sort === s.value
                  ? "bg-muted text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question list */}
      <div className="flex flex-col gap-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-destructive/50 py-16">
            <p className="text-sm text-destructive">Failed to load questions.</p>
          </div>
        ) : questions.length > 0 ? (
          questions.map((q) => (
            <QuestionCard
              key={q.id}
              id={q.id}
              title={q.title}
              description={q.body}
              tags={q.tags}
              votes={q.votes}
              views={q.views}
              isAiAnswered={q.aiAnswerGenerated}
              author={q.author.name}
              askedAt={formatRelativeTime(new Date(q.createdAt))}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
            <p className="text-sm text-muted-foreground">No questions found.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <div className="mt-8">
          <PaginationBar
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => setParams({ page: String(p) })}
          />
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex max-w-4xl items-center justify-center px-4 py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <QuestionsPage />
    </Suspense>
  );
}
