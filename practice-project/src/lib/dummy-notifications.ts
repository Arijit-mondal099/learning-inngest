export type NotificationType = "answer" | "accepted" | "vote" | "system"

export interface NotificationData {
  id: string
  type: NotificationType
  message: string
  questionId?: string
  questionTitle?: string
  isRead: boolean
  createdAt: string
}

export const dummyNotifications: NotificationData[] = [
  {
    id: "n1",
    type: "answer",
    message: "CodeMaster posted an answer to your question",
    questionId: "1",
    questionTitle: "How to handle async errors in React?",
    isRead: false,
    createdAt: "5 minutes ago",
  },
  {
    id: "n2",
    type: "accepted",
    message: "Your answer was accepted on",
    questionId: "1",
    questionTitle: "How to handle async errors in React?",
    isRead: false,
    createdAt: "1 hour ago",
  },
  {
    id: "n3",
    type: "vote",
    message: "Your question received 5 upvotes",
    questionId: "3",
    questionTitle: "Understanding React hooks dependencies",
    isRead: false,
    createdAt: "3 hours ago",
  },
  {
    id: "n4",
    type: "answer",
    message: "next_expert posted an answer to your question",
    questionId: "3",
    questionTitle: "Middleware not working in Next.js 16",
    isRead: true,
    createdAt: "1 day ago",
  },
  {
    id: "n5",
    type: "system",
    message: "Welcome to Ask! Start by asking your first question",
    isRead: true,
    createdAt: "2 days ago",
  },
  {
    id: "n6",
    type: "accepted",
    message: "Your answer was accepted on",
    questionId: "5",
    questionTitle: "React hooks dependency array explained",
    isRead: true,
    createdAt: "3 days ago",
  },
  {
    id: "n7",
    type: "vote",
    message: "Your answer received 12 upvotes",
    questionId: "7",
    questionTitle: "Prisma connection pooling in serverless",
    isRead: true,
    createdAt: "1 week ago",
  },
  {
    id: "n8",
    type: "answer",
    message: "perf_geek posted an answer to your question",
    questionId: "13",
    questionTitle: "React.memo vs useMemo vs useCallback",
    isRead: true,
    createdAt: "2 weeks ago",
  },
]
