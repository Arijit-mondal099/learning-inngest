export interface AnswerData {
  id: string
  content: string
  authorData: { name: string; image: string | null }
  isAiGenerated: boolean
  isAccepted: boolean
  votes: number
  createdAt: string
}

export const dummyAnswers: Record<string, AnswerData[]> = {
  "1": [
    {
      id: "a1",
      content:
        "The best pattern for handling async errors in React is to use a combination of error boundaries and local state management. Here's a comprehensive approach:\n\n```tsx\nfunction useAsync<T>(fn: () => Promise<T>) {\n  const [state, setState] = useState<{\n    data: T | null\n    error: Error | null\n    loading: boolean\n  }>({ data: null, error: null, loading: true })\n\n  useEffect(() => {\n    fn()\n      .then((data) => setState({ data, error: null, loading: false }))\n      .catch((error) => setState({ data: null, error, loading: false }))\n  }, [])\n\n  return state\n}\n```\n\nKey principles:\n1. **Always handle promises in useEffect** — wrap async logic and catch errors inside the effect\n2. **Use error boundaries** for rendering fallbacks when errors occur in child components\n3. **Separate loading, error, and data states** — never assume a request succeeded\n4. **Consider using React Query/Suspense** for more complex async patterns",
      authorData: { name: "CodeMaster", image: null },
      isAiGenerated: true,
      isAccepted: true,
      votes: 24,
      createdAt: "2 hours ago",
    },
    {
      id: "a2",
      content:
        "I've been using this pattern and it works well:\n\n```tsx\nexport function useAsyncData<T>(\n  fetcher: () => Promise<T>,\n  deps: unknown[] = []\n) {\n  const [data, setData] = useState<T | null>(null)\n  const [error, setError] = useState<Error | null>(null)\n  const [loading, setLoading] = useState(true)\n\n  useEffect(() => {\n    let cancelled = false\n    setLoading(true)\n\n    fetcher()\n      .then((result) => {\n        if (!cancelled) {\n          setData(result)\n          setError(null)\n        }\n      })\n      .catch((err) => {\n        if (!cancelled) {\n          setError(err)\n          setData(null)\n        }\n      })\n      .finally(() => {\n        if (!cancelled) setLoading(false)\n      })\n\n    return () => { cancelled = true }\n  }, deps)\n\n  return { data, error, loading }\n}\n```\n\nThe `cancelled` flag prevents state updates on unmounted components, which is a common pitfall.",
      authorData: { name: "react_dev", image: null },
      isAiGenerated: false,
      isAccepted: false,
      votes: 15,
      createdAt: "1 hour ago",
    },
  ],
  "3": [
    {
      id: "a3",
      content:
        "Next.js 16 middleware has specific constraints. Here's how to debug common issues:\n\n**Check your matcher config:**\n```ts\nexport const config = {\n  matcher: [\n    '/((?!api|_next/static|_next/image|favicon.ico).*)',\n  ],\n}\n```\n\n**Ensure middleware.ts is in the root** — not in `src/` or `app/`. The file must be at the project root level.\n\n**Common pitfalls:**\n1. Middleware only runs for matching routes — verify your matcher\n2. Response headers modified in middleware won't be visible to the client in some cases\n3. `NextResponse.next()` and `NextResponse.redirect()` are your main tools\n\nIf you're still having issues, check if the route is statically rendered. Middleware doesn't run for static pages that are served directly from the edge cache.",
      authorData: { name: "next_expert", image: null },
      isAiGenerated: true,
      isAccepted: false,
      votes: 11,
      createdAt: "1 day ago",
    },
    {
      id: "a4",
      content:
        "I had the same issue. Turned out my middleware file was in the wrong location. Make sure it's directly in the project root (not in `src/` or `app/`). Also check that your `next.config.ts` doesn't have `skipMiddlewareUrlNormalize: true`.",
      authorData: { name: "dev_nick", image: null },
      isAiGenerated: false,
      isAccepted: false,
      votes: 7,
      createdAt: "2 days ago",
    },
  ],
  "5": [
    {
      id: "a5",
      content:
        "The dependency array in React hooks controls when side effects re-run. Here's the mental model:\n\n**Rules:**\n- Every reactive value (state, props, derived values) used inside the effect MUST be in the dependency array\n- The array compares values using `Object.is`\n- An empty array `[]` means the effect runs once on mount\n- No array at all means the effect runs on every render\n\n**Example:**\n```tsx\nconst [count, setCount] = useState(0)\n\n// Runs on every render (no array)\nuseEffect(() => {\n  document.title = `Count: ${count}`\n})\n\n// Runs only when count changes\nuseEffect(() => {\n  console.log('Count changed:', count)\n}, [count])\n\n// Runs once on mount\nuseEffect(() => {\n  fetchData()\n}, [])\n```\n\n**Common mistake:** Omitting a dependency can lead to stale closures where your effect references an old value.",
      authorData: { name: "hooks_expert", image: null },
      isAiGenerated: true,
      isAccepted: true,
      votes: 19,
      createdAt: "4 days ago",
    },
    {
      id: "a6",
      content:
        "One thing to add: the React team recommends using the `exhaustive-deps` ESLint rule to catch missing dependencies. It's included in the default Next.js ESLint config and will warn you when you forget something.",
      authorData: { name: "react_newbie", image: null },
      isAiGenerated: false,
      isAccepted: false,
      votes: 12,
      createdAt: "3 days ago",
    },
  ],
  "7": [
    {
      id: "a7",
      content:
        "For Prisma connection pooling in serverless, here's the recommended setup:\n\n```ts\nimport { PrismaClient } from '@prisma/client'\n\nconst globalForPrisma = globalThis as unknown as {\n  prisma: PrismaClient | undefined\n}\n\nexport const prisma =\n  globalForPrisma.prisma ??\n  new PrismaClient({\n    log: process.env.NODE_ENV === 'development' ? ['query'] : [],\n  })\n\nif (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma\n```\n\n**Key recommendations:**\n1. Use **PgBouncer** or **Supabase Pooler** for connection pooling in serverless\n2. Set `connection_limit` in your connection string\n3. For Vercel: use `@prisma/adapter-pg` with connection pooling\n4. Enable `previewFeatures = [\"driverAdapters\"]` in schema if using edge\n5. Always cache the Prisma client globally to avoid hot functions creating new connections",
      authorData: { name: "db_expert", image: null },
      isAiGenerated: true,
      isAccepted: true,
      votes: 18,
      createdAt: "6 days ago",
    },
  ],
  "10": [
    {
      id: "a8",
      content:
        "Here's a decision framework for Server vs Client Components:\n\n**Use Server Components when:**\n- Fetching data from a database or API\n- Rendering static content that doesn't need interactivity\n- Accessing backend resources directly (tokens, secrets)\n- Reducing client-side JavaScript bundle size\n\n**Use Client Components when:**\n- Using state or lifecycle effects (`useState`, `useEffect`)\n- Handling user interactions (onClick, onChange)\n- Using browser-only APIs\n- Using context providers\n\n**The \"use client\" boundary:**\nA component with `\"use client\"` makes it and all its children Client Components. Server Components can import Client Components, but not the other way around.\n\n**Practical rule:** Start with Server Components by default. Only add `\"use client\"` when you need interactivity.",
      authorData: { name: "next_pro", image: null },
      isAiGenerated: true,
      isAccepted: true,
      votes: 22,
      createdAt: "1 week ago",
    },
    {
      id: "a9",
      content:
        "I'd add that you can also mix them effectively. For example, wrap interactive parts in small Client Components and keep the rest as Server Components. This is called the \"islands architecture\" pattern.",
      authorData: { name: "architect_dev", image: null },
      isAiGenerated: false,
      isAccepted: false,
      votes: 8,
      createdAt: "6 days ago",
    },
  ],
  "13": [
    {
      id: "a10",
      content:
        "Here's a clear breakdown of when to use each:\n\n**`React.memo`** — prevents re-renders when props haven't changed (shallow comparison)\n```tsx\nexport const ExpensiveList = React.memo(function ExpensiveList({ items }: Props) {\n  return items.map(item => <ExpensiveItem key={item.id} {...item} />)\n})\n```\n\n**`useMemo`** — memoizes computed values\n```tsx\nconst sortedItems = useMemo(\n  () => items.sort((a, b) => a.name.localeCompare(b.name)),\n  [items]\n)\n```\n\n**`useCallback`** — memoizes function references to prevent child re-renders\n```tsx\nconst handleClick = useCallback((id: string) => {\n  setSelected(id)\n}, [])\n```\n\n**Rule of thumb:** Don't optimize prematurely. Add these only when you've identified a performance bottleneck through profiling.",
      authorData: { name: "perf_geek", image: null },
      isAiGenerated: true,
      isAccepted: true,
      votes: 16,
      createdAt: "2 weeks ago",
    },
    {
      id: "a11",
      content:
        "Also worth noting: `React.memo` is mostly useful for components that render often with the same props. If your component re-renders infrequently, the overhead of memo comparison might not be worth it.",
      authorData: { name: "react_dev_99", image: null },
      isAiGenerated: false,
      isAccepted: false,
      votes: 5,
      createdAt: "2 weeks ago",
    },
  ],
  "15": [
    {
      id: "a12",
      content:
        "Here are the essential accessibility testing tools for React apps:\n\n**Automated checks:**\n1. **axe-core / @axe-core/react** — runs accessibility audits in your test suite\n2. **Lighthouse** — built into Chrome DevTools, checks for common a11y issues\n3. **ESLint-plugin-jsx-a11y** — catches issues at code time (e.g., missing alt text)\n\n**Manual testing:**\n1. **Keyboard navigation** — tab through your entire app\n2. **Screen readers** — NVDA (Windows) or VoiceOver (Mac)\n3. **Contrast checkers** — WebAIM Contrast Checker\n\n**React-specific:**\n```bash\nnpm install @axe-core/react\n```\nThen add to your app:\n```tsx\nif (process.env.NODE_ENV !== 'production') {\n  const axe = await import('@axe-core/react')\n  axe.default(React, ReactDOM, 1000)\n}\n```\n\n**Pro tip:** Make accessibility checks part of your CI pipeline with `@axe-core/playwright` or `cypress-axe`.",
      authorData: { name: "a11y_advocate", image: null },
      isAiGenerated: true,
      isAccepted: false,
      votes: 14,
      createdAt: "2 weeks ago",
    },
  ],
  "18": [
    {
      id: "a13",
      content:
        "Common reasons why environment variables don't load in Next.js:\n\n1. **File name matters** — Next.js loads:\n   - `.env.local` (local overrides, should be in .gitignore)\n   - `.env` (default)\n   - `.env.development` / `.env.production`\n\n2. **Prefix requirement** — To expose env vars to the browser, prefix with `NEXT_PUBLIC_`\n\n3. **Server restart needed** — Environment variables are loaded at build/start time\n\n4. **Check your .gitignore** — If `.env.local` is ignored, make sure it actually exists locally\n\n```bash\n# .env.local\nDATABASE_URL=postgresql://...\nNEXT_PUBLIC_API_URL=http://localhost:3000/api\n```\n\nAfter adding/updating `.env.local`, fully restart the dev server (don't rely on Fast Refresh).",
      authorData: { name: "env_frustrated", image: null },
      isAiGenerated: true,
      isAccepted: false,
      votes: 10,
      createdAt: "3 weeks ago",
    },
  ],
  "20": [
    {
      id: "a14",
      content:
        "For rate limiting Next.js API routes in production:\n\n**Option 1: Vercel/Edge middleware**\n```ts\nimport { rateLimit } from '@vercel/edge-rate-limit'\n\nexport default rateLimit({\n  max: 10,\n  windowMs: 60000,\n})\n```\n\n**Option 2: Upstash Redis**\n```ts\nimport { Ratelimit } from '@upstash/ratelimit'\nimport { Redis } from '@upstash/redis'\n\nconst ratelimit = new Ratelimit({\n  redis: Redis.fromEnv(),\n  limiter: Ratelimit.slidingWindow(10, '10 s'),\n})\n\nexport async function GET(request: NextRequest) {\n  const { success } = await ratelimit.limit(\n    request.headers.get('x-forwarded-for') ?? 'anonymous'\n  )\n  \n  if (!success) {\n    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })\n  }\n  \n  // handle request\n}\n```\n\n**Best practices:**\n- Use IP-based or user-ID-based rate limiting\n- Return proper `Retry-After` headers\n- Apply different limits for different endpoints\n- Consider using a CDN-level rate limiter (Cloudflare, AWS WAF)",
      authorData: { name: "security_mind", image: null },
      isAiGenerated: true,
      isAccepted: true,
      votes: 21,
      createdAt: "4 weeks ago",
    },
  ],
}
