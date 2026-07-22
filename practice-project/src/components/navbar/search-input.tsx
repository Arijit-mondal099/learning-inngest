"use client"

import { Search } from "lucide-react"

import { cn } from "@/lib/utils"

interface SearchInputProps {
  className?: string
  onClick?: () => void
}

export function SearchInput({ className, onClick }: SearchInputProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex h-8 w-full max-w-sm cursor-text items-center gap-2 rounded-lg border border-input bg-background px-2.5 text-sm text-muted-foreground transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
        className,
      )}
    >
      <Search className="size-4 shrink-0" />
      <input
        type="search"
        placeholder="Search questions..."
        className="flex-1 border-none bg-transparent outline-none placeholder:text-muted-foreground"
        aria-label="Search questions"
      />
      <kbd className="pointer-events-none hidden sm:inline-block select-none items-center gap-1 rounded border border-border px-1.5 py-0.5 text-xs font-mono opacity-60">
        <span className="text-xs">⌘</span>K
      </kbd>
    </div>
  )
}
