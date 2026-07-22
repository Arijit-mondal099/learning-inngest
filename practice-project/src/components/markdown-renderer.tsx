import React from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"
import Image from "next/image"
import type { Components } from "react-markdown"

import { cn } from "@/lib/utils"

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  const components: Components = {
    h1: ({ children, ...props }) => (
      <h1 className="mb-4 mt-8 text-2xl font-bold first:mt-0" {...props}>
        {children}
      </h1>
    ),
    h2: ({ children, ...props }) => (
      <h2 className="mb-3 mt-6 text-xl font-semibold" {...props}>
        {children}
      </h2>
    ),
    h3: ({ children, ...props }) => (
      <h3 className="mb-2 mt-5 text-lg font-semibold" {...props}>
        {children}
      </h3>
    ),
    h4: ({ children, ...props }) => (
      <h4 className="mb-2 mt-4 text-base font-semibold" {...props}>
        {children}
      </h4>
    ),
    p: ({ children, ...props }) => (
      <p className="mb-4 leading-relaxed last:mb-0" {...props}>
        {children}
      </p>
    ),
    ul: ({ children, ...props }) => (
      <ul className="mb-4 ml-6 list-disc space-y-1" {...props}>
        {children}
      </ul>
    ),
    ol: ({ children, ...props }) => (
      <ol className="mb-4 ml-6 list-decimal space-y-1" {...props}>
        {children}
      </ol>
    ),
    li: ({ children, ...props }) => (
      <li className="leading-relaxed" {...props}>
        {children}
      </li>
    ),
    a: ({ children, href, ...props }) => (
      <a
        href={href}
        className="font-medium text-primary underline underline-offset-2 hover:text-primary/80"
        target="_blank"
        rel="noopener noreferrer"
        {...props}
      >
        {children}
      </a>
    ),
    blockquote: ({ children, ...props }) => (
      <blockquote
        className="mb-4 border-l-4 border-muted-foreground/20 pl-4 italic text-muted-foreground"
        {...props}
      >
        {children}
      </blockquote>
    ),
    hr: (props) => <hr className="my-6 border-border" {...props} />,
    img: ({ alt, src, title }) => (
      <Image
        alt={alt ?? ""}
        src={String(src ?? "")}
        title={title}
        width={0}
        height={0}
        sizes="100vw"
        className="my-4 h-auto max-w-full rounded-lg"
        unoptimized
      />
    ),
    table: ({ children, ...props }) => (
      <div className="mb-4 overflow-x-auto">
        <table className="w-full border-collapse text-sm" {...props}>
          {children}
        </table>
      </div>
    ),
    th: ({ children, ...props }) => (
      <th
        className="border border-border bg-muted/50 px-3 py-2 text-left font-semibold"
        {...props}
      >
        {children}
      </th>
    ),
    td: ({ children, ...props }) => (
      <td className="border border-border px-3 py-2" {...props}>
        {children}
      </td>
    ),
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className ?? "")
      const isInline = !match

      if (isInline) {
        return (
          <code
            className="rounded-md bg-muted px-1.5 py-0.5 text-sm font-mono font-medium"
            {...props}
          >
            {children}
          </code>
        )
      }

      const codeString = String(children).replace(/\n$/, "")

      return (
        <div className="not-prose mb-4 overflow-hidden rounded-lg border">
          <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-1.5">
            <span className="text-xs text-muted-foreground">
              {match[1]}
            </span>
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
            customStyle={{
              margin: 0,
              borderBottomLeftRadius: "0.5rem",
              borderBottomRightRadius: "0.5rem",
              fontSize: "0.8125rem",
              lineHeight: "1.5",
            }}
            codeTagProps={{
              style: {
                fontFamily: "var(--font-mono), monospace",
              },
            }}
          >
            {codeString}
          </SyntaxHighlighter>
        </div>
      )
    },
    pre({ children }) {
      return <>{children}</>
    },
  }

  return (
    <div className={cn("prose-custom", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
