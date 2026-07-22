"use client"

import { useState, useRef, useEffect } from "react"
import { Search, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog"

const dummyQuestions = [
  {
    id: 1,
    title: "How to handle async errors in React?",
    excerpt: "I'm trying to catch errors from async operations in my React components...",
  },
  {
    id: 2,
    title: "Best practices for React state management",
    excerpt: "What are the best practices for managing state in large React applications?",
  },
  {
    id: 3,
    title: "Understanding React hooks dependencies",
    excerpt: "Can someone explain how the useEffect dependency array works?",
  },
  {
    id: 4,
    title: "Performance optimization in Next.js",
    excerpt: "My Next.js app is slow on the client side. How can I improve performance?",
  },
  {
    id: 5,
    title: "TypeScript generics with React components",
    excerpt: "How do I properly type generic React components with TypeScript?",
  },
]

interface SearchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  const [query, setQuery] = useState("")

  const openRef = useRef(open)
  const onOpenChangeRef = useRef(onOpenChange)

  useEffect(() => {
    openRef.current = open
    onOpenChangeRef.current = onOpenChange
  })

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        onOpenChangeRef.current(!openRef.current)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setQuery("")
    }
    onOpenChange(newOpen)
  }

  const filtered = dummyQuestions.filter(
    (q) =>
      q.title.toLowerCase().includes(query.toLowerCase()) ||
      q.excerpt.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent
          className="fixed top-1/2 left-1/2 z-50 grid w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 gap-0 rounded-xl border bg-popover p-0 shadow-xl outline-none"
          showCloseButton={false}
        >
          <div className="flex items-center border-b border-border px-4 py-3">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search questions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 border-none bg-transparent shadow-none focus-visible:border-transparent focus-visible:ring-0"
              autoFocus
            />
            <kbd className="pointer-events-none inline-flex items-center gap-0.5 rounded border border-border px-1.5 py-0.5 text-xs font-mono opacity-60">
              <span className="text-xs">Esc</span>
            </kbd>
          </div>

          <div className="max-h-96 overflow-y-auto p-2">
            {filtered.length > 0 ? (
              <ul className="space-y-1">
                {filtered.map((question) => (
                  <li key={question.id}>
                    <button
                      className="w-full cursor-pointer rounded-lg border border-transparent p-3 text-left transition-colors hover:bg-muted hover:text-foreground"
                      onClick={() => handleOpenChange(false)}
                    >
                      <p className="text-sm font-medium">{question.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {question.excerpt}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <X className="mb-2 size-6 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  {query ? "No results found." : "Type to search questions..."}
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
