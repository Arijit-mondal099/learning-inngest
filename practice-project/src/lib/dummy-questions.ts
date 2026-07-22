export const tagCatalog = [
  { id: "t1", name: "react", slug: "react" },
  { id: "t2", name: "error-handling", slug: "error-handling" },
  { id: "t3", name: "async", slug: "async" },
  { id: "t4", name: "state-management", slug: "state-management" },
  { id: "t5", name: "architecture", slug: "architecture" },
  { id: "t6", name: "next.js", slug: "next-js" },
  { id: "t7", name: "middleware", slug: "middleware" },
  { id: "t8", name: "app-router", slug: "app-router" },
  { id: "t9", name: "typescript", slug: "typescript" },
  { id: "t10", name: "generics", slug: "generics" },
  { id: "t11", name: "hooks", slug: "hooks" },
  { id: "t12", name: "useEffect", slug: "use-effect" },
  { id: "t13", name: "tailwind-css", slug: "tailwind-css" },
  { id: "t14", name: "css-variables", slug: "css-variables" },
  { id: "t15", name: "styling", slug: "styling" },
  { id: "t16", name: "prisma", slug: "prisma" },
  { id: "t17", name: "database", slug: "database" },
  { id: "t18", name: "shadcn-ui", slug: "shadcn-ui" },
  { id: "t19", name: "theming", slug: "theming" },
  { id: "t20", name: "css", slug: "css" },
  { id: "t21", name: "infinite-scroll", slug: "infinite-scroll" },
  { id: "t22", name: "performance", slug: "performance" },
  { id: "t23", name: "react-server-components", slug: "react-server-components" },
  { id: "t24", name: "zod", slug: "zod" },
  { id: "t25", name: "react-hook-form", slug: "react-hook-form" },
  { id: "t26", name: "validation", slug: "validation" },
  { id: "t27", name: "docker", slug: "docker" },
  { id: "t28", name: "postgresql", slug: "postgresql" },
  { id: "t29", name: "optimization", slug: "optimization" },
  { id: "t30", name: "git", slug: "git" },
  { id: "t31", name: "workflow", slug: "workflow" },
  { id: "t32", name: "version-control", slug: "version-control" },
  { id: "t33", name: "accessibility", slug: "accessibility" },
  { id: "t34", name: "testing", slug: "testing" },
  { id: "t35", name: "websockets", slug: "websockets" },
  { id: "t36", name: "real-time", slug: "real-time" },
  { id: "t37", name: "grid", slug: "grid" },
  { id: "t38", name: "flexbox", slug: "flexbox" },
  { id: "t39", name: "environment-variables", slug: "environment-variables" },
  { id: "t40", name: "config", slug: "config" },
  { id: "t41", name: "turborepo", slug: "turborepo" },
  { id: "t42", name: "monorepo", slug: "monorepo" },
  { id: "t43", name: "api", slug: "api" },
  { id: "t44", name: "rate-limiting", slug: "rate-limiting" },
  { id: "t45", name: "security", slug: "security" },
]

function tagNames(names: string[]) {
  return names.map((name) => tagCatalog.find((t) => t.name === name)!)
}

interface QuestionData {
  id: string
  title: string
  description: string
  body: string
  tags: string[]
  tagsData: { id: string; name: string; slug: string }[]
  votes: number
  views: number
  isAiAnswered: boolean
  author: string
  authorData: { name: string; image: string | null; role?: string }
  askedAt: string
}

export const dummyQuestions: QuestionData[] = [
  {
    id: "1",
    title: "How to handle async errors in React?",
    description:
      "I'm trying to catch errors from async operations in my React components. I've tried try/catch but it doesn't seem to work with useEffect. What's the best pattern for handling errors in async React code?",
    body:
      "I'm working on a React application where I need to fetch data from an API inside a `useEffect` hook. The problem is that try/catch doesn't seem to catch errors the way I expect when used with async functions inside useEffect.\n\nHere's my current code:\n\n```tsx\nuseEffect(() => {\n  async function fetchData() {\n    try {\n      const response = await fetch('/api/data')\n      const data = await response.json()\n      setData(data)\n    } catch (error) {\n      // This doesn't always catch\n      console.error('Failed to fetch:', error)\n    }\n  }\n  fetchData()\n}, [])\n```\n\nWhat's the recommended pattern for handling async errors in React? Are there any libraries or approaches that make this more robust? I'm particularly interested in patterns that handle network errors, JSON parsing errors, and unexpected response shapes.",
    tags: ["react", "error-handling", "async"],
    tagsData: tagNames(["react", "error-handling", "async"]),
    votes: 42,
    views: 3200,
    isAiAnswered: true,
    author: "john_doe",
    authorData: { name: "John Doe", image: null, role: "Software Engineer" },
    askedAt: "2 hours ago",
  },
  {
    id: "2",
    title: "Best practices for React state management in 2026",
    description:
      "With the evolution of React and new tools available, what are the current best practices for managing state in large React applications?",
    body:
      "I'm building a medium-to-large scale React application and I'm trying to decide on the right state management approach. With the introduction of React Server Components, improved Context APIs, and new tools like Zustand and Jotai gaining popularity, I'm confused about what the current best practices are.\n\nMy app needs:\n- Global state (user auth, theme)\n- Server state (data fetching, caching)\n- Form state (complex forms with validation)\n- URL state (filters, pagination)\n\nWhat approach do you recommend in 2026? Should I stick with React's built-in tools (Context + useReducer) or reach for an external library?",
    tags: ["react", "state-management", "architecture"],
    tagsData: tagNames(["react", "state-management", "architecture"]),
    votes: 128,
    views: 15000,
    isAiAnswered: false,
    author: "sarah_dev",
    authorData: { name: "Sarah Dev", image: null, role: "Full Stack Developer" },
    askedAt: "5 hours ago",
  },
  {
    id: "3",
    title: "Next.js 16 App Router middleware not firing",
    description:
      "My middleware.ts file in the root of my Next.js project doesn't seem to be executing for certain routes. I've checked the matcher config but can't figure out what's wrong.",
    body:
      "I'm using Next.js 16 with the App Router and I've created a `middleware.ts` file at the root of my project. The middleware runs for some routes but not others. Here's my setup:\n\n```ts\n// middleware.ts\nexport function middleware(request: NextRequest) {\n  console.log('Middleware running for:', request.nextUrl.pathname)\n  return NextResponse.next()\n}\n\nexport const config = {\n  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],\n}\n```\n\nSome pages, especially static ones, seem to bypass the middleware entirely. Is this expected behavior? How can I ensure middleware runs for all routes that need it?",
    tags: ["next.js", "middleware", "app-router"],
    tagsData: tagNames(["next.js", "middleware", "app-router"]),
    votes: 18,
    views: 890,
    isAiAnswered: true,
    author: "dev_nick",
    authorData: { name: "Nick Dev", image: null, role: "Next.js Enthusiast" },
    askedAt: "1 day ago",
  },
  {
    id: "4",
    title: "TypeScript generics with React components",
    description:
      "How do I properly type generic React components with TypeScript? I want to create a reusable list component that can accept different item types.",
    body:
      "I'm trying to create a reusable data list component in React with TypeScript generics. The component should accept an array of items and render them using a render prop or slot. I'm struggling with the type definitions.\n\nHere's what I have so far:\n\n```tsx\ninterface ListProps<T> {\n  items: T[]\n  renderItem: (item: T, index: number) => React.ReactNode\n  keyExtractor: (item: T) => string\n}\n\nfunction List<T>({ items, renderItem, keyExtractor }: ListProps<T>) {\n  return (\n    <ul>\n      {items.map((item, index) => (\n        <li key={keyExtractor(item)}>{renderItem(item, index)}</li>\n      ))}\n    </ul>\n  )\n}\n```\n\nIs this the correct approach? Are there any pitfalls with TypeScript generics and React that I should be aware of?",
    tags: ["typescript", "react", "generics"],
    tagsData: tagNames(["typescript", "react", "generics"]),
    votes: 67,
    views: 5400,
    isAiAnswered: false,
    author: "ts_master",
    authorData: { name: "TS Master", image: null },
    askedAt: "3 days ago",
  },
  {
    id: "5",
    title: "Understanding React hooks dependency arrays",
    description:
      "Can someone explain how the useEffect dependency array works? When should I include a variable in the array vs when should I leave it out?",
    body:
      "I've been using React hooks for a while but I still get confused about the dependency array of `useEffect`. Sometimes my effects run too often, sometimes they don't run when I expect them to.\n\n```tsx\nconst [count, setCount] = useState(0)\nconst [name, setName] = useState('')\n\n// When should I include count here?\nuseEffect(() => {\n  document.title = `Count: ${count}`\n}, [count])\n\n// What about functions?\nconst handleSubmit = () => {\n  // uses count and name\n}\n\nuseEffect(() => {\n  handleSubmit()\n}, []) // Should handleSubmit be here?\n```\n\nI need a clear explanation of the rules and mental model for dependency arrays across all hooks (useEffect, useMemo, useCallback).",
    tags: ["react", "hooks", "useEffect"],
    tagsData: tagNames(["react", "hooks", "useEffect"]),
    votes: 34,
    views: 2800,
    isAiAnswered: true,
    author: "react_newbie",
    authorData: { name: "React Newbie", image: null },
    askedAt: "4 days ago",
  },
  {
    id: "6",
    title: "Tailwind CSS v4 dynamic colors with CSS variables",
    description:
      "I'm migrating to Tailwind v4 and having trouble using dynamic colors with CSS variables. The old approach using arbitrary values doesn't seem to work the same way.",
    body:
      "I'm migrating from Tailwind CSS v3 to v4 and my dynamic color system using CSS variables is broken. In v3, I could do:\n\n```html\n<div class=\"bg-[var(--my-color)]\">Content</div>\n```\n\nBut in v4, this doesn't seem to work the same way. I've tried:\n\n```css\n@theme {\n  --color-accent: var(--my-color);\n}\n```\n\nBut the theme variables don't pick up runtime changes to the CSS variable. How should I handle dynamic colors in Tailwind v4? My use case is a theming system where users can customize colors.",
    tags: ["tailwind-css", "css-variables", "styling"],
    tagsData: tagNames(["tailwind-css", "css-variables", "styling"]),
    votes: 25,
    views: 1900,
    isAiAnswered: false,
    author: "css_wizard",
    authorData: { name: "CSS Wizard", image: null },
    askedAt: "5 days ago",
  },
  {
    id: "7",
    title: "Prisma connection pooling best practices",
    description:
      "What's the recommended way to handle connection pooling with Prisma in a serverless Next.js deployment? I'm seeing connection timeouts under load.",
    body:
      "I have a Next.js app deployed on Vercel using Prisma with PostgreSQL. Under load, I'm seeing connection timeouts and `Too many clients` errors. I know I need connection pooling but I'm not sure about the best setup.\n\nCurrent setup:\n```ts\nconst prisma = new PrismaClient()\n```\n\nMy questions:\n1. Should I use Prisma's built-in connection pooling or an external tool like PgBouncer?\n2. How do I configure the connection limit?\n3. Is the `@prisma/adapter-pg` necessary for serverless?\n4. What about edge runtime support?\n\nLooking for production-tested configurations.",
    tags: ["prisma", "database", "next.js"],
    tagsData: tagNames(["prisma", "database", "next.js"]),
    votes: 53,
    views: 4100,
    isAiAnswered: true,
    author: "db_expert",
    authorData: { name: "DB Expert", image: null },
    askedAt: "6 days ago",
  },
  {
    id: "8",
    title: "Shadcn UI custom theme not applying",
    description:
      "I've customized my shadcn/ui theme in globals.css but some components aren't picking up the new colors. I've tried rebuilding but no luck.",
    body:
      "I followed the shadcn/ui theming guide and updated my CSS variables in `globals.css`. However, some components like Button, Card, and Dialog don't reflect the new colors. I've tried:\n- Deleting `.next` and rebuilding\n- Restarting the dev server\n- Clearing browser cache\n\nHere's my globals.css:\n```css\n@import \"tailwindcss\";\n\n@theme inline {\n  --color-primary: oklch(0.5 0.2 250);\n  --color-background: oklch(0.98 0 0);\n  --color-muted: oklch(0.95 0.01 250);\n}\n```\n\nWhat am I missing? Is there something specific about how shadcn/ui resolves theme variables?",
    tags: ["shadcn-ui", "theming", "css"],
    tagsData: tagNames(["shadcn-ui", "theming", "css"]),
    votes: 11,
    views: 670,
    isAiAnswered: false,
    author: "ui_designer",
    authorData: { name: "UI Designer", image: null },
    askedAt: "1 week ago",
  },
  {
    id: "9",
    title: "How to implement infinite scroll in React?",
    description:
      "I need to implement infinite scrolling for a feed of items. What's the most efficient approach using Intersection Observer?",
    body:
      "I'm building a feed that needs to load more items as the user scrolls down. I want to use the Intersection Observer API for performance reasons instead of scroll event listeners.\n\nHere's my current attempt:\n```tsx\nfunction useInfiniteScroll(callback: () => void) {\n  const observerRef = useRef<IntersectionObserver | null>(null)\n  const sentinelRef = useRef<HTMLDivElement>(null)\n\n  useEffect(() => {\n    observerRef.current = new IntersectionObserver(([entry]) => {\n      if (entry.isIntersecting) {\n        callback()\n      }\n    })\n\n    if (sentinelRef.current) {\n      observerRef.current.observe(sentinelRef.current)\n    }\n\n    return () => observerRef.current?.disconnect()\n  }, [callback])\n\n  return sentinelRef\n}\n```\n\nAre there any issues with this approach? Should I use a library like `react-intersection-observer` instead?",
    tags: ["react", "infinite-scroll", "performance"],
    tagsData: tagNames(["react", "infinite-scroll", "performance"]),
    votes: 89,
    views: 7200,
    isAiAnswered: false,
    author: "frontend_dev",
    authorData: { name: "Frontend Dev", image: null },
    askedAt: "1 week ago",
  },
  {
    id: "10",
    title: "Server Components vs Client Components in Next.js",
    description:
      "I'm confused about when to use Server Components vs Client Components. What are the rules of thumb for deciding which one to use?",
    body:
      "With Next.js 16's App Router, I'm trying to understand the mental model for Server Components vs Client Components. The documentation says \"use client\" marks the boundary, but I'm not sure where to draw that line.\n\nKey questions:\n1. Can a Server Component import a Client Component?\n2. Can a Client Component import a Server Component?\n3. How do I pass data from a Server Component to a Client Component?\n4. What happens to context providers in this model?\n5. When should I NOT use a Server Component?\n\nI'm looking for practical examples and decision rules, not just theoretical explanations.",
    tags: ["next.js", "react-server-components", "architecture"],
    tagsData: tagNames(["next.js", "react-server-components", "architecture"]),
    votes: 156,
    views: 18000,
    isAiAnswered: true,
    author: "next_pro",
    authorData: { name: "Next Pro", image: null },
    askedAt: "1 week ago",
  },
  {
    id: "11",
    title: "Zod schema validation with form libraries",
    description:
      "How do I integrate Zod schemas with react-hook-form for form validation? Are there any performance considerations with complex nested schemas?",
    body:
      "I want to use Zod for form validation with `react-hook-form`. I know `@hookform/resolvers` provides a Zod adapter, but I'm concerned about performance with large, nested schemas.\n\n```tsx\nimport { useForm } from 'react-hook-form'\nimport { zodResolver } from '@hookform/resolvers/zod'\nimport { z } from 'zod'\n\nconst schema = z.object({\n  email: z.string().email(),\n  profile: z.object({\n    name: z.string().min(2),\n    address: z.object({\n      street: z.string(),\n      city: z.string(),\n      zip: z.string().regex(/^\\d{5}$/),\n    }),\n  }),\n})\n\ntype FormData = z.infer<typeof schema>\n\nconst { register, handleSubmit, formState: { errors } } = useForm<FormData>({\n  resolver: zodResolver(schema),\n})\n```\n\nDoes Zod validate the entire schema on every field change, or is it smart about only validating the changed field?",
    tags: ["zod", "react-hook-form", "validation"],
    tagsData: tagNames(["zod", "react-hook-form", "validation"]),
    votes: 45,
    views: 3600,
    isAiAnswered: false,
    author: "form_lover",
    authorData: { name: "Form Lover", image: null },
    askedAt: "1 week ago",
  },
  {
    id: "12",
    title: "Docker compose for full-stack Next.js app",
    description:
      "I'm trying to set up Docker Compose for my Next.js app with PostgreSQL. What's the best configuration for development and production?",
    body:
      "I'm containerizing my Next.js application with PostgreSQL. I need a `docker-compose.yml` that works for both development (with hot reload) and production (optimized build).\n\nMy stack:\n- Next.js 16 (App Router)\n- Prisma (ORM)\n- PostgreSQL\n- Redis (for caching)\n\nI need help with:\n1. Multi-stage Dockerfile for Next.js\n2. Docker Compose networking between services\n3. Environment variable management\n4. Volume mounts for development vs production\n5. Running Prisma migrations in Docker\n\nCan someone share a battle-tested configuration?",
    tags: ["docker", "next.js", "postgresql"],
    tagsData: tagNames(["docker", "next.js", "postgresql"]),
    votes: 31,
    views: 2400,
    isAiAnswered: false,
    author: "docker_newb",
    authorData: { name: "Docker Newb", image: null },
    askedAt: "2 weeks ago",
  },
  {
    id: "13",
    title: "React memo vs useMemo vs useCallback",
    description:
      "I'm trying to optimize my React app and I'm confused about when to use React.memo, useMemo, and useCallback. Do they all serve different purposes?",
    body:
      "React provides three memoization tools and I keep mixing them up:\n\n- `React.memo` — a higher-order component\n- `useMemo` — a hook for values\n- `useCallback` — a hook for functions\n\nWhen should I use each one? Are there performance costs to using them too much? I've heard that premature optimization is bad, but I also don't want unnecessary re-renders.\n\nMy specific scenario:\n- A parent component fetches data and passes it to a child list\n- Each list item has a click handler\n- The parent has local state for filters\n\nWhich of these tools should I apply where?",
    tags: ["react", "optimization", "hooks"],
    tagsData: tagNames(["react", "optimization", "hooks"]),
    votes: 72,
    views: 5800,
    isAiAnswered: true,
    author: "perf_geek",
    authorData: { name: "Perf Geek", image: null },
    askedAt: "2 weeks ago",
  },
  {
    id: "14",
    title: "Git workflow for solo developers",
    description:
      "What's a good Git workflow for a solo developer working on a side project? Should I still use feature branches or just commit to main?",
    body:
      "I'm a solo developer working on a side project. I've always used feature branches in team settings, but for my own project, I'm wondering if it's overkill.\n\nCurrent workflow:\n- Commit directly to main\n- Push when I have a working feature\n- Write commit messages in present tense\n\nShould I adopt:\n- Feature branches + PRs?\n- Git flow?\n- Trunk-based development?\n- Something else?\n\nI want good practices without unnecessary ceremony. What works well for a team of one?",
    tags: ["git", "workflow", "version-control"],
    tagsData: tagNames(["git", "workflow", "version-control"]),
    votes: 15,
    views: 1200,
    isAiAnswered: false,
    author: "solo_dev",
    authorData: { name: "Solo Dev", image: null },
    askedAt: "2 weeks ago",
  },
  {
    id: "15",
    title: "Accessibility testing tools for React apps",
    description:
      "What tools do you recommend for testing accessibility in React applications? I want to catch issues early in development.",
    body:
      "I want to make my React application accessible, but I'm overwhelmed by the number of tools and approaches. I need recommendations for:\n\n1. **Static analysis** — ESLint plugins that catch a11y issues at code time\n2. **Automated testing** — Integration/unit testing tools for accessibility\n3. **Browser tools** — Extensions and DevTools for manual testing\n4. **CI/CD integration** — Tools that can run in pipelines\n\nI'm particularly interested in tools that catch:\n- Missing ARIA attributes\n- Keyboard navigation issues\n- Color contrast problems\n- Screen reader compatibility\n\nWhat's your recommended stack for a Next.js + React project?",
    tags: ["accessibility", "testing", "react"],
    tagsData: tagNames(["accessibility", "testing", "react"]),
    votes: 38,
    views: 2900,
    isAiAnswered: true,
    author: "a11y_advocate",
    authorData: { name: "A11Y Advocate", image: null },
    askedAt: "2 weeks ago",
  },
  {
    id: "16",
    title: "WebSockets with Next.js API routes",
    description:
      "Can I use WebSockets with Next.js API routes? I need real-time updates for a collaborative feature and I'm not sure about the best approach.",
    body:
      "I need to implement real-time collaborative editing in my Next.js app. I'm considering WebSockets but I'm not sure how well they work with Next.js API routes.\n\nOptions I'm considering:\n1. **Socket.io** — a separate server alongside Next.js\n2. **WebSockets in API routes** — using Next.js route handlers\n3. **Server-Sent Events (SSE)** — simpler than WebSockets\n4. **Third-party service** — Pusher, Ably, Supabase Realtime\n\nHas anyone successfully implemented WebSockets with Next.js? What approach do you recommend for a feature where multiple users edit a document simultaneously?",
    tags: ["websockets", "next.js", "real-time"],
    tagsData: tagNames(["websockets", "next.js", "real-time"]),
    votes: 27,
    views: 2100,
    isAiAnswered: false,
    author: "realtime_fan",
    authorData: { name: "Realtime Fan", image: null },
    askedAt: "3 weeks ago",
  },
  {
    id: "17",
    title: "CSS Grid vs Flexbox for complex layouts",
    description:
      "When should I use CSS Grid vs Flexbox for complex page layouts? I keep reaching for Flexbox but wondering if Grid would be better.",
    body:
      "I've been using Flexbox for everything, but I know CSS Grid is better for certain scenarios. I want to understand when to use each one.\n\nMy typical layouts:\n- Page-level (header, sidebar, main, footer)\n- Card grids (responsive cards in rows)\n- Form layouts (labels + inputs)\n- Centered content with max-width\n\nCan someone explain the mental model for choosing between Grid and Flexbox? I'd love a decision tree or set of rules like:\n- \"If it's one-dimensional, use Flexbox\"\n- \"If it's two-dimensional, use Grid\"\n\nBut I've found cases where this rule doesn't hold.",
    tags: ["css", "grid", "flexbox"],
    tagsData: tagNames(["css", "grid", "flexbox"]),
    votes: 94,
    views: 7600,
    isAiAnswered: false,
    author: "css_learner",
    authorData: { name: "CSS Learner", image: null },
    askedAt: "3 weeks ago",
  },
  {
    id: "18",
    title: "Environment variables in Next.js not loading",
    description:
      "My environment variables defined in .env.local are not being picked up by my Next.js app. I've tried restarting the dev server multiple times.",
    body:
      "I created a `.env.local` file in my Next.js project root with the following variables:\n\n```\nDATABASE_URL=postgresql://localhost:5432/mydb\nNEXT_PUBLIC_API_URL=http://localhost:3000/api\nAUTH_SECRET=my-secret-key\n```\n\nBut when I try to access them:\n```ts\nconsole.log(process.env.DATABASE_URL) // undefined\nconsole.log(process.env.NEXT_PUBLIC_API_URL) // undefined\n```\n\nI've tried:\n- Restarting the dev server multiple times\n- Deleting `.next` folder\n- Checking that `.env.local` is in the root (not in `src/`)\n- Verifying the file is not in `.gitignore`\n\nWhat else could be wrong?",
    tags: ["next.js", "environment-variables", "config"],
    tagsData: tagNames(["next.js", "environment-variables", "config"]),
    votes: 22,
    views: 1700,
    isAiAnswered: true,
    author: "env_frustrated",
    authorData: { name: "Env Frustrated", image: null },
    askedAt: "3 weeks ago",
  },
  {
    id: "19",
    title: "Monorepo setup with Turborepo and Next.js",
    description:
      "I'm setting up a monorepo with Turborepo containing multiple Next.js apps. What's the recommended project structure and configuration?",
    body:
      "I'm planning a monorepo with Turborepo that will contain:\n- 2 Next.js apps (admin panel + public site)\n- A shared UI component library\n- Shared TypeScript types\n- A Prisma database package\n\nProject structure I'm considering:\n```\napps/\n  admin/\n    next.config.ts\n    package.json\n  web/\n    next.config.ts\n    package.json\npackages/\n  ui/\n  types/\n  database/\n```\n\nI need guidance on:\n1. Turborepo configuration for both dev and build\n2. Shared TypeScript configs\n3. Dependency management between packages\n4. CI/CD setup\n5. Prisma schema sharing\n\nWhat's the recommended way to set this up in 2026?",
    tags: ["turborepo", "monorepo", "next.js"],
    tagsData: tagNames(["turborepo", "monorepo", "next.js"]),
    votes: 48,
    views: 3900,
    isAiAnswered: false,
    author: "architect_dev",
    authorData: { name: "Architect Dev", image: null },
    askedAt: "4 weeks ago",
  },
  {
    id: "20",
    title: "Rate limiting API routes in production",
    description:
      "How should I implement rate limiting for my Next.js API routes in production? I need to prevent abuse while keeping things fast.",
    body:
      "I'm preparing my Next.js app for production launch and I need to implement rate limiting on my API routes to prevent abuse and DDoS attacks.\n\nRequirements:\n- Limit requests per IP address\n- Different limits for different endpoints (e.g., auth endpoints stricter than read endpoints)\n- Low latency (don't add significant overhead)\n- Works with serverless deployment (Vercel)\n\nI'm considering:\n- **Upstash Ratelimit** (Redis-based, works on edge)\n- **Vercel's Edge Rate Limiting**\n- **Cloudflare rate limiting** (if using Cloudflare proxy)\n- **Custom middleware** with in-memory tracking\n\nWhat's the most reliable and cost-effective approach for a production app?",
    tags: ["api", "rate-limiting", "security"],
    tagsData: tagNames(["api", "rate-limiting", "security"]),
    votes: 61,
    views: 4800,
    isAiAnswered: true,
    author: "security_mind",
    authorData: { name: "Security Mind", image: null },
    askedAt: "4 weeks ago",
  },
]

export function getQuestionById(id: string) {
  return dummyQuestions.find((q) => q.id === id) ?? null
}
