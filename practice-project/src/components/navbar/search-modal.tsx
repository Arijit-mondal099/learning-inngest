"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search, X, Loader2 } from "lucide-react"

import { Input } from "@/components/ui/input"
import { useSearch } from "@/lib/queries/search"
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog"

interface SearchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [debounced, setDebounced] = useState("")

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

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 300)
    return () => clearTimeout(timer)
  }, [query])

  const { data, isLoading } = useSearch(debounced)
  const results = data?.results ?? []

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setQuery("")
      setDebounced("")
    }
    onOpenChange(newOpen)
  }

  function handleSelect(id: string) {
    handleOpenChange(false)
    router.push(`/questions/${id}`)
  }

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
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              </div>
            ) : debounced.length >= 2 && results.length > 0 ? (
              <ul className="space-y-1">
                {results.map((question) => (
                  <li key={question.id}>
                    <button
                      className="w-full cursor-pointer rounded-lg border border-transparent p-3 text-left transition-colors hover:bg-muted hover:text-foreground"
                      onClick={() => handleSelect(question.id)}
                    >
                      <p className="text-sm font-medium">{question.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                        {question.body}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <X className="mb-2 size-6 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  {debounced.length >= 2 ? "No results found." : "Type to search questions..."}
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
